import Razorpay from "razorpay"
import {
  AbstractPaymentProvider,
  BigNumber,
  MedusaError,
} from "@medusajs/framework/utils"
import {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"

type Options = {
  key_id: string
  key_secret: string
  webhook_secret?: string
}

type InjectedDependencies = {
  logger: Logger
}

/**
 * Amounts flow through this provider in Medusa's decimal currency units
 * (e.g. 748 for ₹748). Razorpay's API works in the smallest currency unit
 * (paise for INR), so every amount is multiplied/divided by 100 at the
 * boundary. This provider only supports INR, matching the single-region
 * scope of this store.
 */
function toPaise(amount: number): number {
  return Math.round(amount * 100)
}

function fromPaise(amount: number): number {
  return amount / 100
}

class RazorpayProviderService extends AbstractPaymentProvider<Options> {
  static identifier = "razorpay"

  protected logger_: Logger
  protected options_: Options
  protected client: Razorpay

  constructor(container: InjectedDependencies, options: Options) {
    super(container, options)

    this.logger_ = container.logger
    this.options_ = options
    this.client = new Razorpay({
      key_id: options.key_id,
      key_secret: options.key_secret,
    })
  }

  static validateOptions(options: Record<string, unknown>) {
    if (!options.key_id || !options.key_secret) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Razorpay provider requires key_id and key_secret in medusa-config.ts options."
      )
    }
  }

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentOutput> {
    const { amount, currency_code, data } = input

    const order = await this.client.orders.create({
      amount: toPaise(Number(amount)),
      currency: currency_code.toUpperCase(),
      // Medusa's core workflow populates `data.session_id` with this
      // payment session's own id before calling initiatePayment - storing
      // it in Razorpay's notes is what lets getWebhookActionAndData later
      // map an incoming webhook back to the correct Medusa payment session.
      notes: {
        session_id: (data?.session_id as string) ?? "",
      },
    })

    return {
      id: order.id,
      data: {
        order_id: order.id,
        key_id: this.options_.key_id,
        amount: order.amount,
        currency: order.currency,
      },
    }
  }

  async authorizePayment(
    input: AuthorizePaymentInput
  ): Promise<AuthorizePaymentOutput> {
    const orderId = input.data?.order_id as string | undefined
    if (!orderId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "No Razorpay order_id found on the payment session."
      )
    }

    const order = await this.client.orders.fetch(orderId)

    if (order.status !== "paid") {
      // The customer may not have finished the Razorpay Checkout flow yet,
      // or Razorpay's systems haven't propagated the payment. The cart can
      // still be completed in an "awaiting" state; the webhook (order.paid)
      // will authorize/capture it once Razorpay confirms the payment.
      return { status: "pending_authorization", data: input.data }
    }

    const { items: payments } = await this.client.orders.fetchPayments(
      orderId
    )
    const capturedPayment = payments.find((p) => p.status === "captured")

    return {
      status: "captured",
      data: {
        ...input.data,
        order_id: order.id,
        payment_id: capturedPayment?.id,
      },
    }
  }

  async getPaymentStatus(
    input: GetPaymentStatusInput
  ): Promise<GetPaymentStatusOutput> {
    const orderId = input.data?.order_id as string | undefined
    if (!orderId) {
      return { status: "pending" }
    }

    const order = await this.client.orders.fetch(orderId)

    switch (order.status) {
      case "paid":
        return { status: "captured" }
      case "attempted":
        return { status: "pending" }
      default:
        return { status: "pending" }
    }
  }

  async capturePayment(
    input: CapturePaymentInput
  ): Promise<CapturePaymentOutput> {
    const paymentId = input.data?.payment_id as string | undefined
    const orderId = input.data?.order_id as string | undefined

    if (!paymentId) {
      // Razorpay auto-captures by default, so authorizePayment already
      // returns "captured" in the common path and this is rarely reached.
      if (!orderId) {
        return { data: input.data }
      }
      const { items: payments } = await this.client.orders.fetchPayments(
        orderId
      )
      const captured = payments.find((p) => p.status === "captured")
      return { data: { ...input.data, payment_id: captured?.id } }
    }

    const payment = await this.client.payments.fetch(paymentId)
    if (payment.status === "captured") {
      return { data: input.data }
    }

    const captured = await this.client.payments.capture(
      paymentId,
      payment.amount as number,
      payment.currency
    )
    return { data: { ...input.data, payment_id: captured.id } }
  }

  async cancelPayment(
    input: CancelPaymentInput
  ): Promise<CancelPaymentOutput> {
    // Razorpay orders don't require explicit cancellation - an order with
    // no successful payment simply stays unpaid on Razorpay's side.
    return { data: input.data }
  }

  async deletePayment(
    input: DeletePaymentInput
  ): Promise<DeletePaymentOutput> {
    return { data: input.data }
  }

  async refundPayment(
    input: RefundPaymentInput
  ): Promise<RefundPaymentOutput> {
    const paymentId = input.data?.payment_id as string | undefined
    if (!paymentId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "No Razorpay payment_id found to refund."
      )
    }

    const refund = await this.client.payments.refund(paymentId, {
      amount: toPaise(Number(input.amount)),
    })

    return { data: { ...input.data, refund_id: refund.id } }
  }

  async retrievePayment(
    input: RetrievePaymentInput
  ): Promise<RetrievePaymentOutput> {
    const orderId = input.data?.order_id as string | undefined
    if (!orderId) {
      return { data: input.data }
    }
    const order = await this.client.orders.fetch(orderId)
    return { data: { ...input.data, ...order } }
  }

  async updatePayment(
    input: UpdatePaymentInput
  ): Promise<UpdatePaymentOutput> {
    // Razorpay orders are immutable once created. If the cart total changed
    // before payment, initiate a fresh order rather than mutating the old one.
    const result = await this.initiatePayment(input)
    return { data: result.data }
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const { data, rawData, headers } = payload
    const signature = headers["x-razorpay-signature"] as string | undefined

    if (!this.options_.webhook_secret || !signature) {
      return { action: "not_supported" }
    }

    const isValid = Razorpay.validateWebhookSignature(
      rawData.toString(),
      signature,
      this.options_.webhook_secret
    )
    if (!isValid) {
      this.logger_.warn("Razorpay webhook: invalid signature, ignoring.")
      return { action: "not_supported" }
    }

    const event = data.event as string

    if (event === "order.paid") {
      const order = (data.payload as any)?.order?.entity
      const sessionId = order?.notes?.session_id
      if (!sessionId) {
        return { action: "not_supported" }
      }
      return {
        action: "captured",
        data: {
          session_id: sessionId,
          amount: new BigNumber(fromPaise(order.amount_paid)),
        },
      }
    }

    if (event === "payment.failed") {
      const payment = (data.payload as any)?.payment?.entity
      const orderId = payment?.order_id
      if (!orderId) {
        return { action: "not_supported" }
      }
      const order = await this.client.orders.fetch(orderId)
      const sessionId = (order.notes as Record<string, string>)?.session_id
      if (!sessionId) {
        return { action: "not_supported" }
      }
      return {
        action: "failed",
        data: {
          session_id: sessionId,
          amount: new BigNumber(fromPaise(payment.amount)),
        },
      }
    }

    return { action: "not_supported" }
  }
}

export default RazorpayProviderService
