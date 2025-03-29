"use server";

import { createClient } from "@/lib/supabase/server";

// Use the same bucket name constant as in image.ts
const BUCKET_NAME = "slurkeboksen-images";

/**
 * Ensures the player images bucket exists with the right permissions
 * This should be called once during application initialization
 */
export async function ensurePlayerImagesBucketExists(): Promise<void> {
  const supabase = await createClient();

  try {
    // Check if bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some((bucket) => bucket.name === BUCKET_NAME);

    if (!bucketExists) {
      // Create bucket if it doesn't exist
      const { error: createError } = await supabase.storage.createBucket(
        BUCKET_NAME,
        {
          public: true, // Make images publicly accessible
          fileSizeLimit: 1024 * 1024, // 1MB limit
          allowedMimeTypes: ["image/jpeg", "image/png"],
        },
      );

      if (createError) {
        console.error(`Error creating ${BUCKET_NAME} bucket:`, createError);
        return;
      }

      console.log(`Created ${BUCKET_NAME} bucket successfully`);

      // Set bucket to public
      await supabase.storage.updateBucket(BUCKET_NAME, {
        public: true,
      });
    }
  } catch (error) {
    console.error("Error configuring storage bucket:", error);
  }
}
