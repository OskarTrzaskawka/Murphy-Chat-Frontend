import { GifboxApi } from "@murphy/common/lib/gifbox";
import { useInstance } from "@murphy/instance";

/**
 * Link to upload GIFs to Gifbox
 */
export const GIFBOX_UPLOAD_URL = "https://gifbox.me/upload";

/**
 * Filter value used to show featured GIFs instead of searching
 */
export const FEATURED_FILTER = "trending";

/**
 * Number of GIFs to request per page
 */
export const PAGE_SIZE = 30;

/**
 * GIF shown in the picker grid
 */
export type PickerGif = {
  /**
   * URL sent as the message
   */
  url: string;
  /**
   * Gifbox GIF ID, used to report shares
   */
  id?: string;
  title?: string;
  /**
   * Still frame shown while the preview loads
   */
  poster?: string;
  preview: {
    type: "video" | "image";
    url: string;
    /**
     * Dimensions, or 0 if unknown
     */
    width: number;
    height: number;
  };
};

/**
 * Gifbox client for this instance. The picker is hidden without an API key.
 */
export function useGifboxApi() {
  const instance = useInstance();

  return new GifboxApi(instance.gifboxUrl, instance.gifboxApiKey!);
}
