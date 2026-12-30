import axiosClient from "../../api/axiosClient";

import Placeholder from "../../assets/images/EVENTRIX-Placeholder.webp";

export default function EventPicture({ eventId, alt, className }) {
  return (
    <img
      src={axiosClient.getUri({ url: `/events/${eventId}/picture` })}
      alt={alt}
      loading="lazy"
      onError={({ currentTarget }) => { currentTarget.src = Placeholder; }}
      className={className}
    />
  )
}