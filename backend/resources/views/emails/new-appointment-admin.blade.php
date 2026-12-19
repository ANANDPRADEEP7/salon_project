<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Appointment Notification</title>
  </head>
  <body style="margin:0; padding:0; background-color:#FAF7F8; font-family:Arial, Helvetica, sans-serif; color:#1A1013;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F8; padding:28px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px; background-color:#FFFFFF; border:1px solid #E5D4D8; border-radius:20px; overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg, #7E1025 0%, #5C0A1A 100%); padding:26px 28px; text-align:left;">
                <p style="margin:0; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#FFD7DF; font-weight:bold;">
                  {{ config('app.name', 'MARAAS MEN SALON') }}
                </p>
                <h1 style="margin:8px 0 0 0; font-size:22px; line-height:1.25; color:#FFFFFF; font-weight:700;">
                  New Appointment Received
                </h1>
              </td>
            </tr>

            <tr>
              <td style="padding:26px 28px;">
                <p style="margin:0 0 18px 0; font-size:14px; line-height:1.6; color:#3B262D;">
                  A new appointment has been booked on your salon website. Here are the complete reservation details:
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F8; border:1px solid #EFE4E7; border-radius:14px; padding:6px 18px;">
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50; width:42%;">Booking ID</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:700; color:#7E1025;">#{{ $appointment->id }} ({{ $appointment->reference_code }})</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Customer Name</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:700; color:#1A1013;">{{ $appointment->customer_name }}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Customer Email</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:600; color:#1A1013;">{{ $appointment->customer_email }}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Phone Number</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:600; color:#1A1013;">{{ $appointment->customer_phone }}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Selected Service</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:700; color:#1A1013;">{{ $appointment->service?->name ?? 'N/A' }}</td>
                  </tr>
                  @if (!empty($appointment->barber?->name))
                    <tr>
                      <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Selected Barber</td>
                      <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:600; color:#1A1013;">{{ $appointment->barber->name }}</td>
                    </tr>
                  @endif
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Total Amount</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:700; color:#7E1025;">&#8377;{{ number_format((float) ($appointment->service?->price ?? 0), 2) }}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Appointment Date</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:600; color:#1A1013;">{{ $formattedDate }}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:12px; color:#5B4B50;">Appointment Time</td>
                    <td style="padding:10px 0; border-bottom:1px solid #EFE4E7; font-size:13px; font-weight:700; color:#1A1013;">{{ $formattedTime }}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0; font-size:12px; color:#5B4B50;">Booking Status</td>
                    <td style="padding:10px 0; font-size:12px; font-weight:700; text-transform:uppercase; color:#7E1025;">{{ ucfirst($appointment->status) }}</td>
                  </tr>
                </table>

                @if (!empty($appointment->notes))
                  <p style="margin:16px 0 0 0; padding:12px 14px; background-color:#FAF7F8; border-left:3px solid #7E1025; font-size:12px; color:#5B4B50;">
                    <strong>Customer Notes:</strong> {{ $appointment->notes }}
                  </p>
                @endif

                <div style="margin-top:24px; text-align:center;">
                  <a
                    href="{{ $adminDashboardUrl }}"
                    style="display:inline-block; background-color:#7E1025; color:#FFFFFF; text-decoration:none; font-size:12px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; padding:13px 26px; border-radius:999px;"
                  >
                    View Booking in Admin Dashboard
                  </a>
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:16px 28px; background-color:#FAF7F8; border-top:1px solid #EFE4E7; text-align:center; font-size:11px; color:#7A686E;">
                {{ config('app.name', 'MARAAS MEN SALON') }} &bull; Automated Booking Notification
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
