<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>MARAAS Men Salon - Appointment Report</title>
    <style>
      @page {
        margin: 22px 24px;
      }
      body {
        font-family: "DejaVu Sans", sans-serif;
        color: #1A1013;
        font-size: 11px;
        line-height: 1.45;
        margin: 0;
        padding: 0;
        background: #FFFFFF;
      }
      .header-table {
        width: 100%;
        border-collapse: collapse;
        border-bottom: 2px solid #7E1025;
        padding-bottom: 12px;
        margin-bottom: 16px;
      }
      .header-table td {
        vertical-align: middle;
        padding-bottom: 12px;
      }
      .logo-box {
        width: 58px;
      }
      .logo-img {
        width: 52px;
        height: 52px;
        border-radius: 10px;
        border: 1.5px solid #7E1025;
      }
      .brand-name {
        font-size: 18px;
        font-weight: 700;
        letter-spacing: 2px;
        color: #1A1013;
        margin: 0;
      }
      .brand-sub {
        font-size: 9px;
        letter-spacing: 2px;
        color: #7E1025;
        font-weight: 700;
        margin: 2px 0 0 0;
        text-transform: uppercase;
      }
      .brand-addr {
        font-size: 8.5px;
        color: #5B4B50;
        margin: 3px 0 0 0;
      }
      .report-meta {
        text-align: right;
      }
      .report-title {
        font-size: 15px;
        font-weight: 700;
        color: #7E1025;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin: 0;
      }
      .report-period {
        font-size: 10.5px;
        font-weight: 700;
        color: #1A1013;
        margin: 4px 0 2px 0;
      }
      .report-generated {
        font-size: 8.5px;
        color: #5B4B50;
        margin: 0;
      }

      .summary-table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 8px 0;
        margin: 0 -8px 18px -8px;
      }
      .summary-card {
        background: #FAF7F8;
        border: 1px solid #E5D4D8;
        border-top: 3px solid #7E1025;
        border-radius: 8px;
        padding: 10px 10px;
        width: 20%;
        text-align: left;
      }
      .summary-label {
        font-size: 8px;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: #5B4B50;
        font-weight: 700;
        margin: 0 0 4px 0;
      }
      .summary-value {
        font-size: 15px;
        font-weight: 700;
        color: #1A1013;
        margin: 0;
      }
      .summary-value.burgundy {
        color: #7E1025;
      }

      .section-heading {
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: #7E1025;
        margin: 0 0 8px 0;
      }

      .data-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 16px;
      }
      .data-table thead th {
        background: #7E1025;
        color: #FFFFFF;
        font-size: 8.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.7px;
        text-align: left;
        padding: 8px 7px;
        border: 1px solid #7E1025;
      }
      .data-table tbody td {
        padding: 7px;
        border-bottom: 1px solid #EFE4E7;
        font-size: 9.5px;
        color: #1A1013;
        vertical-align: middle;
      }
      .data-table tbody tr:nth-child(even) {
        background: #FAF7F8;
      }
      .text-right {
        text-align: right !important;
      }
      .status-pill {
        display: inline-block;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 8px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .status-completed {
        background: #E0F2FE;
        color: #0369A1;
      }
      .status-confirmed {
        background: #DCFCE7;
        color: #15803D;
      }
      .status-pending {
        background: #FEF3C7;
        color: #B45309;
      }
      .status-cancelled,
      .status-rejected {
        background: #FEE2E2;
        color: #B91C1C;
      }
      .empty-state {
        text-align: center;
        padding: 24px;
        color: #5B4B50;
        background: #FAF7F8;
        border: 1px dashed #D8C2C7;
      }
      .totals-bar {
        width: 100%;
        border-collapse: collapse;
        background: #FAF7F8;
        border: 1px solid #E5D4D8;
        margin-top: 6px;
      }
      .totals-bar td {
        padding: 10px 12px;
        font-size: 10px;
      }
      .footer-note {
        margin-top: 16px;
        padding-top: 8px;
        border-top: 1px solid #EFE4E7;
        font-size: 8px;
        color: #7A686E;
        text-align: center;
      }
    </style>
  </head>
  <body>
    <table class="header-table">
      <tr>
        @if (!empty($logoDataUri))
          <td class="logo-box">
            <img src="{{ $logoDataUri }}" alt="MARAAS Logo" class="logo-img" />
          </td>
        @endif
        <td>
          <p class="brand-name">{{ $brandName }}</p>
          <p class="brand-sub">Hair &middot; Skin &middot; Makeup</p>
          <p class="brand-addr">Kavala, Maruthayoor, Guruvayur, Pavaratty, Kerala 680507</p>
        </td>
        <td class="report-meta">
          <p class="report-title">Appointment Report</p>
          <p class="report-period">{{ $periodLabel }}</p>
          <p class="report-generated">Generated: {{ $generatedAt }}</p>
        </td>
      </tr>
    </table>

    <table class="summary-table">
      <tr>
        <td class="summary-card">
          <p class="summary-label">Total Appointments</p>
          <p class="summary-value">{{ $summary['total_appointments'] }}</p>
        </td>
        <td class="summary-card">
          <p class="summary-label">Completed</p>
          <p class="summary-value">{{ $summary['completed_appointments'] }}</p>
        </td>
        <td class="summary-card">
          <p class="summary-label">Pending</p>
          <p class="summary-value">{{ $summary['pending_appointments'] }}</p>
        </td>
        <td class="summary-card">
          <p class="summary-label">Cancelled</p>
          <p class="summary-value">{{ $summary['cancelled_appointments'] }}</p>
        </td>
        <td class="summary-card">
          <p class="summary-label">Total Revenue</p>
          <p class="summary-value burgundy">&#8377;{{ number_format($summary['total_revenue'], 2) }}</p>
        </td>
      </tr>
    </table>

    <p class="section-heading">Appointment Details</p>

    @if (count($appointments) === 0)
      <div class="empty-state">
        No appointments found for the selected reporting period.
      </div>
    @else
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer Name</th>
            <th>Phone Number</th>
            <th>Service Name</th>
            <th>Date</th>
            <th>Time</th>
            <th class="text-right">Price</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          @foreach ($appointments as $apt)
            <tr>
              <td>#{{ $apt['id'] }}</td>
              <td><strong>{{ $apt['customer_name'] }}</strong></td>
              <td>{{ $apt['customer_phone'] }}</td>
              <td>{{ $apt['service_name'] }}</td>
              <td>{{ $apt['appointment_date'] }}</td>
              <td>{{ \Carbon\Carbon::parse($apt['appointment_time'])->format('g:i A') }}</td>
              <td class="text-right">&#8377;{{ number_format($apt['service_price'], 2) }}</td>
              <td>
                <span class="status-pill status-{{ $apt['status'] }}">
                  {{ ucfirst($apt['status']) }}
                </span>
              </td>
            </tr>
          @endforeach
        </tbody>
      </table>
    @endif

    <table class="totals-bar">
      <tr>
        <td><strong>Total Appointments:</strong> {{ $summary['total_appointments'] }} (Confirmed: {{ $summary['confirmed_appointments'] }}, Completed: {{ $summary['completed_appointments'] }})</td>
        <td class="text-right"><strong>Total Revenue:</strong> <span style="color:#7E1025; font-size:12px;">&#8377;{{ number_format($summary['total_revenue'], 2) }}</span></td>
      </tr>
    </table>

    <div class="footer-note">
      {{ $brandName }} &bull; Official Appointment &amp; Revenue Report &bull; {{ $periodLabel }}
    </div>
  </body>
</html>
