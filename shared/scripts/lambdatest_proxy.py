from mitmproxy import http
import json

def request(flow: http.HTTPFlow):
    url = flow.request.pretty_url
    print(f" {flow.request.method} {url}")

    if "a-digital.test.digitaledge.cigna.com/v1/profile" in url:
        print(f"🎯 MATCHED: {url}")
        try:
            if flow.request.content:
                data = json.loads(flow.request.content)
                print(f"📦 Original Payload: {data}")

                data["message"] = "dummy response"

                flow.request.content = json.dumps(data).encode("utf-8")
                print(f"📦 Modified Payload: {data}")
        except Exception as e:
            print(f"❌ Error modifying payload: {e}")
