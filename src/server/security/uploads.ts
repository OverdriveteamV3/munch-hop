/**
 * S3 presigned upload URLs — short TTL, content-type bound, merchant/worker scoped keys.
 */

export interface SignedUploadRequest {
  bucket: string;
  objectKey: string;
  contentType: string;
  expiresInSeconds: number;
}

export interface SignedUploadResult {
  uploadUrl: string;
  objectKey: string;
  expiresAt: string;
}

export interface UploadUrlSigner {
  createPutUrl(request: SignedUploadRequest): Promise<SignedUploadResult>;
}

/** Demo signer — no AWS calls */
export class MockUploadUrlSigner implements UploadUrlSigner {
  async createPutUrl(request: SignedUploadRequest): Promise<SignedUploadResult> {
    const expiresAt = new Date(
      Date.now() + request.expiresInSeconds * 1000,
    ).toISOString();
    return {
      uploadUrl: `https://mock-s3.local/${request.bucket}/${request.objectKey}?demo=1`,
      objectKey: request.objectKey,
      expiresAt,
    };
  }
}