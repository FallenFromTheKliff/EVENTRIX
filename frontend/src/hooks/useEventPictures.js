import { useState } from "react";

export default function useEventPictures(event) {
  const [image, setImage] = useState("");
  const [edited, setEdited] = useState(null);
  const [slide, setSlide] = useState(0);
  const pictures = edited ?? event?.previewImages ?? [];

  const addPictures = (added) => {
    setEdited([...pictures, ...added.map((imageUrl) => ({ imageUrl }))]);
    setSlide(pictures.length);
  };
  const removePicture = (index) => {
    setEdited(pictures.filter((_, i) => i !== index));
    if (index <= slide) setSlide(Math.max(0, slide - 1));
  };

  return {
    photo: image || event?.thumbnailUrl,
    pictures,
    changed: image !== "" || pictures.some(({ id }) => !id) || pictures.length !== (event?.previewImages.length ?? 0),
    slide,
    setSlide,
    setImage,
    addPictures,
    removePicture
  };
}