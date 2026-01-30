import json

def handler(event, context):
    path = event.get('rawPath', '/')
    http_method = event.get('requestContext', {}).get('http', {}).get('method', 'GET')

    if path == "/health":
        return {"statusCode": 200, "body": json.dumps({"status": "healthy"})}
    elif path == "/status":
        return {"statusCode": 200, "body": json.dumps({"status": "thing running"})}
    elif path == "/run-job":
        return {"statusCode": 200, "body": json.dumps({"status": "job running"})}
    
    return {"statusCode": 404, "body": json.dumps({"error": "Route not Found"})}