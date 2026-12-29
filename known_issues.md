### AVIF (HEIC, HEIF)

 - Orientation comes only from `irot` (rotation) and `imir` (mirroring). If
   neither is present, `orientation` is omitted. HEIF treats Exif orientation
   as informational. Both libheif and libvips ignore it, as do Chrome and
   Firefox for AVIF. Falling back to Exif could make you swap width and height
   for an image displayed without rotation.
 - images where metadata is encoded after image data are not supported (should
   not happen in real world, because such data layout not recommended by standard)
 - cropping transformation (`clap` box) is ignored (anyway, no supported
   by browsers yet)


### JPEG

 - exif (with orientation) is ignored, if placed after image data (should not
   happen in real world, because such data layout not recommended by standard)


### PNG

 - exif (with orientation) is ignored (not supported by browsers anyway)


### WEBP

 - Full download required, because exif data is frequently located at the end
   of file.
