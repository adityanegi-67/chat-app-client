import { useState } from "react";

const TONES = [
  "bg-note-blue text-inkblue border-note-blue-border",
  "bg-note-coral text-ink border-note-coral-border",
  "bg-paper text-ink border-line",
];

function getTone(name = "") {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return TONES[sum % TONES.length];
}

function Avatar({ src, name = "?", size = "md" }) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
  }[size];

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClasses} rounded-full object-cover border border-line shrink-0 bg-paper`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} ${getTone(
        name
      )} rounded-full border flex items-center justify-center font-mono font-medium uppercase shrink-0 select-none`}
    >
      {name?.[0] || "?"}
    </div>
  );
}

export default Avatar;
