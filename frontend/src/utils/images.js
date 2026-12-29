export const imageTypes = ["image/png", "image/jpeg", "image/webp"];

const resizeImage = (file, width, height) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const scale = Math.max(width / img.width, height / img.height);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    context.drawImage(img, (width - img.width * scale) / 2, (height - img.height * scale) / 2, img.width * scale, img.height * scale);
    URL.revokeObjectURL(url);
    resolve(canvas.toDataURL("image/jpeg", 0.92));
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    reject();
  };
  img.src = url;
});

export const pickImages = async ({ target }, { limit = 1, width, height, onPick, onError }) => {
  const files = [...target.files].slice(0, limit);
  target.value = "";
  if (!files.length) return;
  if (files.some((file) => !imageTypes.includes(file.type))) {
    onError("Only PNG, JPG, and WEBP images are allowed!");
    return;
  }
  try {
    onPick(await Promise.all(files.map((file) => resizeImage(file, width, height))));
  } catch {
    onError("Unable to read that image!");
  }
};