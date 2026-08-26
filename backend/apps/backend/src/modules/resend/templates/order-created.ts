type OrderItem = {
  title: string
  quantity: number
  total: number
}

export type OrderData = {
  display_id: number
  email: string
  currency_code: string
  total: number
  items: OrderItem[]
  shipping_address?: {
    first_name?: string | null
    last_name?: string | null
    address_1?: string | null
    city?: string | null
    postal_code?: string | null
  } | null
}

function formatInr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function renderOrderCreatedEmail(order: OrderData) {
  const itemRows = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #eee;color:#171715;font-size:14px;">
            ${item.title} &times; ${item.quantity}
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #eee;color:#171715;font-size:14px;text-align:right;">
            ${formatInr(item.total)}
          </td>
        </tr>`
    )
    .join("")

  const address = order.shipping_address
  const addressLine = address
    ? `${address.first_name ?? ""} ${address.last_name ?? ""}, ${
        address.address_1 ?? ""
      }, ${address.city ?? ""} ${address.postal_code ?? ""}`
    : ""

  const html = `
  <!DOCTYPE html>
  <html>
  <body style="margin:0;padding:0;background:#f5f4f0;font-family:Georgia,'Times New Roman',serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f4f0;padding:32px 0;">
      <tr>
        <td align="center">
          <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="background:#0e0e0d;padding:28px 32px;">
                <span style="color:#f3f1ea;font-size:22px;letter-spacing:0.5px;">Autoroq</span>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;">
                <p style="color:#c6963b;font-size:13px;text-transform:uppercase;letter-spacing:1px;margin:0 0 8px;">
                  Order confirmed
                </p>
                <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;color:#171715;">
                  Thank you for your order
                </h1>
                <p style="color:#555;font-size:14px;line-height:1.6;margin:0 0 24px;">
                  Order #${order.display_id} has been placed successfully. We'll notify you again once it ships.
                </p>

                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
                  ${itemRows}
                  <tr>
                    <td style="padding:16px 0 0;color:#171715;font-size:16px;font-weight:bold;">Total</td>
                    <td style="padding:16px 0 0;color:#c6963b;font-size:16px;font-weight:bold;text-align:right;">
                      ${formatInr(order.total)}
                    </td>
                  </tr>
                </table>

                ${
                  addressLine
                    ? `<p style="color:#888;font-size:12px;margin-top:24px;border-top:1px solid #eee;padding-top:16px;">
                        Shipping to: ${addressLine}
                      </p>`
                    : ""
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`

  return {
    subject: `Autoroq — Order #${order.display_id} confirmed`,
    html,
  }
}
