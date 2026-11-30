#!/bin/sh
# Creates the private audio bucket once S3 is reachable. Run by the `createbuckets` compose service.
BUCKET=selah-audio
ENDPOINT=http://s3:9000

i=0
while [ "$i" -lt 30 ]; do
    if aws --endpoint-url "$ENDPOINT" s3api head-bucket --bucket "$BUCKET" 2>/dev/null; then
        echo "bucket $BUCKET exists"
        exit 0
    fi
    if aws --endpoint-url "$ENDPOINT" s3api create-bucket --bucket "$BUCKET" >/dev/null 2>&1; then
        echo "bucket $BUCKET created"
        exit 0
    fi
    i=$((i + 1))
    sleep 1
done
echo "could not reach S3 at $ENDPOINT" >&2
exit 1
