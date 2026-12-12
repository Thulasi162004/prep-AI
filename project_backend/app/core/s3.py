import uuid

import boto3
from fastapi import UploadFile

from botocore.config import Config
from botocore.exceptions import ClientError
from app.core.config import settings


s3_client = boto3.client(
    "s3",
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    region_name=settings.AWS_REGION,
    endpoint_url=f"https://s3.{settings.AWS_REGION}.amazonaws.com",
    config=Config(
        signature_version="s3v4",
        s3={"addressing_style": "virtual"},
    ),
)


async def upload_file(
    file: UploadFile,
    folder: str,
) -> str:
    """
    Upload a file to S3 and return its object key.
    """

    if not file.filename:
        raise ValueError("Filename is missing.")

    extension = file.filename.rsplit(".", 1)[-1]

    filename = f"{uuid.uuid4()}.{extension}"

    s3_key = f"{folder}/{filename}"

    s3_client.upload_fileobj(
        Fileobj=file.file,
        Bucket=settings.AWS_S3_BUCKET_NAME,
        Key=s3_key,
        ExtraArgs={
            "ContentType": file.content_type,
        },
    )

    return s3_key

def generate_presigned_url(
    s3_key: str,
    expires_in: int = 3600,
) -> str:
    """
    Generate a pre-signed URL for downloading a file from S3.
    """

    return s3_client.generate_presigned_url(
        ClientMethod="get_object",
        Params={
            "Bucket": settings.AWS_S3_BUCKET_NAME,
            "Key": s3_key,
        },
        ExpiresIn=expires_in,
    )

def delete_file(
    s3_key: str,
) -> None:
    """
    Delete a file from S3 using its object key.
    """

    try:
        s3_client.delete_object(
            Bucket=settings.AWS_S3_BUCKET_NAME,
            Key=s3_key,
        )

    except ClientError:
        raise