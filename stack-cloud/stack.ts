import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as path from 'path';
import {HttpApi, HttpMethod} from '@aws-cdk/aws-apigatewayv2-alpha';
import {HttpLambdaIntegration} from '@aws-cdk/aws-apigatewayv2-integrations-alpha';

export class CloudStack extends cdk.Stack {
    // VPC
    public readonly vpc: ec2.Vpc;

    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        this.vpc = new ec2.Vpc(this, 'stack1-Vpc', {
            maxAzs: 2,
            natGateways: 0,
            subnetConfiguration: [{
                name: 'public',
                subnetType: cdk.aws_ec2.SubnetType.PUBLIC, 
            },
            {
                name: 'private',
                subnetType: cdk.aws_ec2.SubnetType.PRIVATE_WITH_EGRESS,
            },],
        });

        const cfnVPC = this.vpc.node.defaultChild as ec2.CfnVPC;
        cfnVPC.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);

        const lambda_sg = new ec2.SecurityGroup(this, 'lambda-sg', {
            vpc: this.vpc,
            allowAllOutbound: true,
            description: 'Security group for lambda functions',
            securityGroupName: 'lambda-sg',
        });
        lambda_sg.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);

        const lambda_role = new iam.Role(this, 'lambda-role', {
            assumedBy:new iam.ServicePrincipal('lambda.amazonaws.com'),
            roleName: 'lambda-role',
            description: 'Role for lambda functions',
        });

        lambda_role.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaVPCAccessExecutionRole'));
        lambda_role.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'));
        lambda_role.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);

        const api_lambda = new lambda.Function(this, 'api-lambda', {
            description: 'Python lambda function to handle API requests for health, status ...',
            functionName: 'api-lambda',
            handler: 'api_logic.handler',
            runtime: lambda.Runtime.PYTHON_3_12,
            code: lambda.Code.fromAsset(path.join(__dirname, '../src/lambda')),
            role: lambda_role,
            vpc: this.vpc,
            vpcSubnets: {
                subnetType: cdk.aws_ec2.SubnetType.PRIVATE_WITH_EGRESS,
            },
            securityGroups: [lambda_sg],
        })
        api_lambda.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);

        const lambdaIntegration = new HttpLambdaIntegration('ApiLambdaIntegration', api_lambda as any);

        const httpApi = new HttpApi(this, 'lambda-api', {
            apiName: 'lambda-api',
            description: 'HTTP API Gateway for Python lambda backend functions',
        });
        httpApi.applyRemovalPolicy(cdk.RemovalPolicy.DESTROY);

        httpApi.addRoutes({
            path: '/health',
            methods: [HttpMethod.GET],
            integration: lambdaIntegration,
        });
        httpApi.addRoutes({
            path: '/status',
            methods: [HttpMethod.GET],
            integration: lambdaIntegration,
        });
        httpApi.addRoutes({
            path: '/run-job',
            methods: [HttpMethod.GET],
            integration: lambdaIntegration,
        });

        new cdk.CfnOutput(this, 'ApiUrl', {
            value: httpApi.url || 'N/A',
            description: 'HTTP API Gateway URL',
        });
    }
}