#!/bin/bash

# 環境変数読み込みスクリプト
# 使用方法: source scripts/load-env.sh [dev|stage|prod]

ENVIRONMENT=${1:-dev}

if [ ! -f "config/environments/${ENVIRONMENT}.env" ]; then
    echo "Error: Environment file config/environments/${ENVIRONMENT}.env not found"
    exit 1
fi

echo "Loading environment variables for ${ENVIRONMENT}..."

# 環境変数ファイルを読み込み
set -a
source "config/environments/${ENVIRONMENT}.env"
set +a

echo "Environment variables loaded for ${ENVIRONMENT}"
echo "AWS Profile: ${AWS_PROFILE}"
echo "AWS Region: ${AWS_REGION}"
echo "Kintone Sub Domain: ${KINTONE_SUB_DOMAIN}" 