import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  renderOrderCreatedEmail,
  type OrderData,
} from "../modules/resend/templates/order-created"

export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const notificationModuleService = container.resolve(Modules.NOTIFICATION)

  const { data: orders } = await query.graph({
    entity: "order",
    fields: [
      "display_id",
      "email",
      "currency_code",
      "total",
      "items.title",
      "items.quantity",
      "items.total",
      "shipping_address.first_name",
      "shipping_address.last_name",
      "shipping_address.address_1",
      "shipping_address.city",
      "shipping_address.postal_code",
    ],
    filters: { id: data.id },
  })

  const order = orders[0]
  if (!order?.email) {
    logger.warn(`order.placed: order ${data.id} has no email, skipping notification.`)
    return
  }

  const { subject, html } = renderOrderCreatedEmail(
    order as unknown as OrderData
  )

  try {
    await notificationModuleService.createNotifications({
      to: order.email,
      channel: "email",
      template: "order-created",
      content: { subject, html },
    })
  } catch (err) {
    logger.error(`Failed to send order confirmation email for ${data.id}`, err)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
