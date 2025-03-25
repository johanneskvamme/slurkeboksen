"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Ensures the slurkeboksen-images bucket exists with the right permissions
 * This should be called once during application initialization
 */
export async function ensurePlayerImagesBucketExists(): Promise<void> {
  const supabase = await createClient();

  try {
    // Check if bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(
      (bucket) => bucket.name === "slurkeboksen-images",
    );

    if (!bucketExists) {
      // Create bucket if it doesn't exist
      const { error: createError } = await supabase.storage.createBucket(
        "slurkeboksen-images",
        {
          public: true, // Make images publicly accessible
          fileSizeLimit: 1024 * 1024, // 1MB limit
          allowedMimeTypes: ["image/jpeg", "image/png"],
        },
      );

      if (createError) {
        console.error(
          "Error creating slurkeboksen-images bucket:",
          createError,
        );
        return;
      }

      console.log("Created slurkeboksen-images bucket successfully");

      // Set bucket to public
      await supabase.storage.updateBucket("slurkeboksen-images", {
        public: true,
      });
    }
  } catch (error) {
    console.error("Error configuring storage bucket:", error);
  }
}
