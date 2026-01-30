# cdk-clickhouse-python-playground1
simple Typescript CDK Stack to push data into Clickhouse

## Architecture
```
VPC ... Clickhouse? or mySQL?
```

## Setup
``` bash
# to allow pathing import of path in api_lambda to handler.  I think
npm install --save-dev @types/node
npx tsc --noEmit

```

### Prerequisites
?

### Installation
``` bash
# AWS CDK and constructs dependencies
npm install aws-cdk-lib constructs

# set up the HTTP API Gateway
npm install @aws-cdk/aws-apigatewayv2-alpha @aws-cdk/aws-apigatewayv2-integrations-alpha
```

### Deployment
``` bash
export AWS_PROFILE=cloudStack1
aws deploy
# check user
aws sts get-caller-identity

# Add cdk.json to project root

npm run build
# add tsconfig.json, app.ts
npx cdk synth
# generates manifest.json

# add permissions to IAM policy to allow
cdk bootstrap

# ...

# deploy
cdk deploy CloudStack

# get API URL from bash output
aws cloudformation describe-stacks --stack-name CloudStack --query "Stacks[0].Outputs"

# test routes
curl https://<api-id>.execute-api.<region>.amazonaws.com/health
curl https://<api-id>.execute-api.<region>.amazonaws.com/status
curl https://<api-id>.execute-api.<region>.amazonaws.com/run-job
```

### Clean-up
``` bash
# Manual deletion of stack
cdk destroy CloudStack --region us-west-2
# or use CloudFormation
aws cloudformation delete-stack --stack-name CloudStack
```
or use Automated deletion: add a destruction Lambda function or script after processes conclude

check if S3 bucket in us-west-2 needs to be deleted.