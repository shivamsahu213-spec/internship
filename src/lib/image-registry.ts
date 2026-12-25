import manifest from "../../public/images/IMAGE_MANIFEST.json";

export interface ImageManifestEntry {
  num: number;
  id: string;
  filename: string;
  path: string;
  page: string;
  section: string;
  desktopDimensions: string;
  mobileDimensions: string;
  aspectRatio: string;
  focalPoint: string;
  priority: string;
  status: string;
}

export const IMAGE_MANIFEST = manifest.assets as ImageManifestEntry[];

/**
 * Single source of truth for approved local image web paths.
 * Once a file is saved under public/images/... and marked `"status": "approved"`
 * in public/images/IMAGE_MANIFEST.json, EditorialImage automatically serves it
 * with zero HTTP 404 requests for unapproved assets.
 */
export function getApprovedImagePaths(): Set<string> {
  return new Set(
    IMAGE_MANIFEST.filter((a) => a.status === "approved").map(
      (a) => "/" + a.path.replace(/^public\//, "")
    )
  );
}
