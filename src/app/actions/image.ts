"use server";

import { createClient } from "@/lib/supabase/server";

// The bucket name used for player images
const BUCKET_NAME = "slurkeboksen-images";

/**
 * Uploads a player image to Supabase Storage
 * @param gameId The game ID
 * @param playerId The player ID
 * @param base64Image The image as a base64 string
 * @returns URL of the uploaded image or null if upload failed
 */
export async function uploadPlayerImage(
  gameId: string,
  playerId: string,
  base64Image: string,
): Promise<string | null> {
  try {
    const supabase = await createClient();

    // Convert base64 to Blob
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    // Create a unique file path
    const filePath = `${gameId}/${playerId}.jpg`;
    // Upload the image
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: "image/jpeg",
        upsert: true, // Overwrite if exists
      });

    if (error) {
      console.error("Error uploading image:", error);
      return null;
    }

    // Get the public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);

    await supabase
      .schema("public")
      .from("player")
      .update({ image_url: publicUrl })
      .eq("id", playerId)
      .select()
      .single();
    return publicUrl;
  } catch (error) {
    console.error("Server error uploading image:", error);
    return null;
  }
}

/**
 * Get a player's image URL
 * This can be called from the server or client
 */
export async function getPlayerImageUrl(
  gameId: string,
  playerId: string,
): Promise<string> {
  // This doesn't need server authentication since it's just constructing a URL
  // We can directly generate the URL with known structure
  const filePath = `${gameId}/${playerId}.jpg`;

  // This matches Supabase's URL structure for public buckets
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/${filePath}`;
}
