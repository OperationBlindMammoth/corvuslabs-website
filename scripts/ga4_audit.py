"""
Corvus Labs (corvuslabs.org) — GA4 Data API Funnel & Lead Audit Script
Uses OAuth Desktop credentials stored outside the git repo at:
  C:\\Users\\Curti\\.gemini\\config\\corvus_ga4_oauth_client.json
and caches the refreshable token at:
  C:\\Users\\Curti\\.gemini\\config\\corvus_ga4_token.json

Usage:
  python scripts/ga4_audit.py          # Last 30 days
  python scripts/ga4_audit.py 7        # Last 7 days
"""

import os
import sys
from google.analytics.data_v1beta import BetaAnalyticsDataClient
from google.analytics.data_v1beta.types import (
    DateRange,
    Dimension,
    Filter,
    FilterExpression,
    FilterExpressionList,
    Metric,
    OrderBy,
    RunReportRequest,
)
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow

GA4_PROPERTY_ID = "569229430"
SCOPES = ["https://www.googleapis.com/auth/analytics.readonly"]
OAUTH_CLIENT_PATH = os.path.expanduser(r"~\.gemini\config\corvus_ga4_oauth_client.json")
TOKEN_PATH = os.path.expanduser(r"~\.gemini\config\corvus_ga4_token.json")

FUNNEL_EVENTS = [
    "page_view",
    "quote_cta_click",
    "quote_form_view",
    "quote_form_start",
    "quote_form_abandon",
    "generate_lead",
    "conversion_event_submit_lead_form",
    "contact_call_click",
    "contact_email_click",
]


def get_client():
    creds = None
    if os.path.isfile(TOKEN_PATH):
        creds = Credentials.from_authorized_user_file(TOKEN_PATH, SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not os.path.isfile(OAUTH_CLIENT_PATH):
                print(f"ERROR: OAuth client JSON not found at:\n  {OAUTH_CLIENT_PATH}")
                sys.exit(1)
            flow = InstalledAppFlow.from_client_secrets_file(OAUTH_CLIENT_PATH, SCOPES)
            creds = flow.run_local_server(port=0)
        with open(TOKEN_PATH, "w", encoding="utf-8") as f:
            f.write(creds.to_json())
    return BetaAnalyticsDataClient(credentials=creds)


def run_report(client, days, dimensions, metrics, dim_filter=None, limit=25, order_metric=None):
    req = RunReportRequest(
        property=f"properties/{GA4_PROPERTY_ID}",
        date_ranges=[DateRange(start_date=f"{days}daysAgo", end_date="today")],
        dimensions=[Dimension(name=d) for d in dimensions],
        metrics=[Metric(name=m) for m in metrics],
        dimension_filter=dim_filter,
        limit=limit,
    )
    if order_metric:
        req.order_bys = [OrderBy(metric=OrderBy.MetricOrderBy(metric_name=order_metric), desc=True)]
    return client.run_report(req)


def print_table(title, headers, rows):
    print(f"\n=== {title} ===")
    if not rows:
        print("  (No data yet for this period)")
        return
    widths = [max(len(str(h)), *(len(str(r[i])) for r in rows)) for i, h in enumerate(headers)]
    fmt = "  " + " | ".join(f"{{:<{w}}}" for w in widths)
    print(fmt.format(*headers))
    print("  " + "-+-".join("-" * w for w in widths))
    for r in rows:
        print(fmt.format(*[str(x) for x in r]))


PROD_HOST_FILTER = FilterExpression(
    filter=Filter(
        field_name="hostName",
        in_list_filter=Filter.InListFilter(values=["corvuslabs.org", "www.corvuslabs.org"]),
    )
)

EXCLUDE_DEBUG_LANDING = FilterExpression(
    not_expression=FilterExpression(
        filter=Filter(
            field_name="landingPagePlusQueryString",
            string_filter=Filter.StringFilter(
                match_type=Filter.StringFilter.MatchType.CONTAINS,
                value="corvus_debug=1",
            ),
        )
    )
)

EXCLUDE_DEBUG_PAGE_LOC = FilterExpression(
    not_expression=FilterExpression(
        filter=Filter(
            field_name="pageLocation",
            string_filter=Filter.StringFilter(
                match_type=Filter.StringFilter.MatchType.CONTAINS,
                value="corvus_debug=1",
            ),
        )
    )
)


def combine_filters(*expressions):
    active = [e for e in expressions if e is not None]
    if not active:
        return None
    if len(active) == 1:
        return active[0]
    return FilterExpression(and_group=FilterExpressionList(expressions=active))


def main():
    days = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 30
    include_dev = "--include-dev" in sys.argv
    session_base_filter = None if include_dev else combine_filters(PROD_HOST_FILTER, EXCLUDE_DEBUG_LANDING)
    scope_note = "ALL hosts (incl. localhost/127.0.0.1 & debug)" if include_dev else "corvuslabs.org production only (excl. localhost & ?corvus_debug=1)"
    client = get_client()
    print(f"Corvus Labs GA4 Audit — Property {GA4_PROPERTY_ID} (Last {days} days | {scope_note})")

    # 1. Traffic by Channel
    resp = run_report(
        client, days,
        dimensions=["sessionDefaultChannelGroup"],
        metrics=["sessions", "totalUsers", "engagedSessions", "keyEvents"],
        dim_filter=session_base_filter,
        order_metric="sessions",
    )
    rows = [[r.dimension_values[0].value, *[m.value for m in r.metric_values]] for r in resp.rows]
    print_table("Traffic by Channel", ["Channel", "Sessions", "Users", "Engaged", "Key Events"], rows)

    # 2. Quote Funnel Events
    ev_only = FilterExpression(
        filter=Filter(
            field_name="eventName",
            in_list_filter=Filter.InListFilter(values=FUNNEL_EVENTS),
        )
    )
    ev_filter = ev_only if include_dev else combine_filters(PROD_HOST_FILTER, EXCLUDE_DEBUG_PAGE_LOC, ev_only)
    resp = run_report(
        client, days,
        dimensions=["eventName"],
        metrics=["eventCount", "totalUsers"],
        dim_filter=ev_filter,
        order_metric="eventCount",
    )
    rows = [[r.dimension_values[0].value, r.metric_values[0].value, r.metric_values[1].value] for r in resp.rows]
    print_table("Quote Funnel & Contact Events", ["Event", "Count", "Users"], rows)

    # 3. Landing Page Performance
    resp = run_report(
        client, days,
        dimensions=["landingPagePlusQueryString"],
        metrics=["sessions", "bounceRate", "averageSessionDuration", "keyEvents"],
        dim_filter=session_base_filter,
        limit=15,
        order_metric="sessions",
    )
    rows = []
    for r in resp.rows:
        lp = r.dimension_values[0].value[:55]
        sessions = r.metric_values[0].value
        bounce = f"{float(r.metric_values[1].value) * 100:.1f}%"
        dur = f"{float(r.metric_values[2].value):.0f}s"
        keys = r.metric_values[3].value
        rows.append([lp, sessions, bounce, dur, keys])
    print_table("Top Landing Pages", ["Landing Page", "Sessions", "Bounce", "Avg Dur", "Key Events"], rows)

    # 4. Paid Search Term & Geo Breakdown
    paid_only = FilterExpression(
        filter=Filter(
            field_name="sessionDefaultChannelGroup",
            string_filter=Filter.StringFilter(value="Paid Search"),
        )
    )
    paid_filter = paid_only if include_dev else combine_filters(PROD_HOST_FILTER, EXCLUDE_DEBUG_LANDING, paid_only)
    resp = run_report(
        client, days,
        dimensions=["sessionCampaignName", "sessionManualTerm", "region", "landingPage"],
        metrics=["sessions", "engagedSessions", "averageSessionDuration", "keyEvents"],
        dim_filter=paid_filter,
        limit=25,
        order_metric="sessions",
    )
    rows = [
        [
            r.dimension_values[0].value[:24],
            r.dimension_values[1].value[:30],
            r.dimension_values[2].value[:18],
            r.dimension_values[3].value[:20],
            r.metric_values[0].value,
            r.metric_values[1].value,
            f"{float(r.metric_values[2].value):.0f}s",
            r.metric_values[3].value,
        ]
        for r in resp.rows
    ]
    print_table(
        "Paid Search Breakdown",
        ["Campaign", "Keyword (utm_term)", "Region", "Landing Page", "Sess", "Eng", "Avg Dur", "Keys"],
        rows,
    )


if __name__ == "__main__":
    main()
