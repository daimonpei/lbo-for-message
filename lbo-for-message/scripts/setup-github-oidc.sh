#!/bin/bash

# GitHub OIDC設定スクリプト
# 使用方法: ./scripts/setup-github-oidc.sh <AWS_ACCOUNT_ID> <GITHUB_REPO>

set -e

AWS_ACCOUNT_ID=${1}
GITHUB_REPO=${2}

if [ -z "$AWS_ACCOUNT_ID" ] || [ -z "$GITHUB_REPO" ]; then
    echo "使用方法: $0 <AWS_ACCOUNT_ID> <GITHUB_REPO>"
    echo "例: $0 931946226506 owner/lbo-for-message"
    exit 1
fi

echo "GitHub OIDC設定を開始します..."
echo "AWS Account ID: $AWS_ACCOUNT_ID"
echo "GitHub Repository: $GITHUB_REPO"

# 環境別のIAMロールを作成
ENVIRONMENTS=("dev" "stage" "prod")

for env in "${ENVIRONMENTS[@]}"; do
    echo "=== $env環境のIAMロールを作成中 ==="
    
    # IAMロールの信頼ポリシー
    cat > /tmp/trust-policy-${env}.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Federated": "arn:aws:iam::${AWS_ACCOUNT_ID}:oidc-provider/token.actions.githubusercontent.com"
            },
            "Action": "sts:AssumeRoleWithWebIdentity",
            "Condition": {
                "StringEquals": {
                    "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
                },
                "StringLike": {
                    "token.actions.githubusercontent.com:sub": "repo:${GITHUB_REPO}:*"
                }
            }
        }
    ]
}
EOF

    # IAMロールの作成
    aws iam create-role \
        --role-name "github-actions-${env}" \
        --assume-role-policy-document file:///tmp/trust-policy-${env}.json \
        --description "GitHub Actions OIDC role for ${env} environment" \
        --profile nbb

    # IAMポリシーの作成
    cat > /tmp/policy-${env}.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "cloudformation:*",
                "s3:*",
                "lambda:*",
                "iam:*",
                "apigateway:*",
                "logs:*"
            ],
            "Resource": "*"
        }
    ]
}
EOF

    # IAMポリシーの作成
    aws iam create-policy \
        --policy-name "github-actions-${env}-policy" \
        --policy-document file:///tmp/policy-${env}.json \
        --profile nbb

    # ポリシーをロールにアタッチ
    aws iam attach-role-policy \
        --role-name "github-actions-${env}" \
        --policy-arn "arn:aws:iam::${AWS_ACCOUNT_ID}:policy/github-actions-${env}-policy" \
        --profile nbb

    # ロールARNを表示
    ROLE_ARN=$(aws iam get-role --role-name "github-actions-${env}" --query 'Role.Arn' --output text --profile nbb)
    echo "✅ ${env}環境のIAMロール作成完了: $ROLE_ARN"
    echo ""
done

# 一時ファイルの削除
rm -f /tmp/trust-policy-*.json /tmp/policy-*.json

echo "🎉 GitHub OIDC設定が完了しました！"
echo ""
echo "次のステップ:"
echo "1. GitHub Secretsに以下のIAMロールARNを設定してください:"
for env in "${ENVIRONMENTS[@]}"; do
    ROLE_ARN=$(aws iam get-role --role-name "github-actions-${env}" --query 'Role.Arn' --output text --profile nbb)
    echo "   - ${env}_AWS_ROLE_ARN: $ROLE_ARN"
done
echo ""
echo "2. GitHub Secretsに以下の環境変数を設定してください:"
echo "   - LINE_ACCESS_TOKEN: あなたのLINE Channel Access Token"
echo "   - LINE_CHANNEL_SECRET: あなたのLINE Channel Secret"
echo "   - KINTONE_SUB_DOMAIN: lbo-for-takeout.cybozu.com"
echo "   - KINTONE_APP_ID_MESSAGE: 289"
echo "   - KINTONE_APP_ID_IDINFO: 289"
echo "   - KINTONE_API_TOKEN_MESSAGE: XuALelDT6QapvaIB3xeQmyE77xGEQ6IpO5Je7FaY"
echo "   - KINTONE_API_TOKEN_IDINFO: XuALelDT6QapvaIB3xeQmyE77xGEQ6IpO5Je7FaY" 