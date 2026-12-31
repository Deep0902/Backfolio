// Small button in the same style as the GlideSelect dropdown (surface, outline, shadow, press effect).
// `primary` is the filled version for the main action.
const SURFACE = "bg-[light-dark(#ffffff,#1c1c1f)] text-gray-900 enabled:hover:bg-[light-dark(#f4f4f5,#28282b)]";
const PRIMARY = "bg-gray-900 text-gray-50 enabled:hover:bg-gray-700";

export default function SoftButton({ primary = false, className = "", type = "button", ...props }) {
  return (
    <button type={type} {...props}
      className={`inline-flex h-8 cursor-pointer touch-manipulation items-center justify-center rounded-lg px-2 text-xs sm:px-2.5 font-medium whitespace-nowrap outline-none select-none
        [box-shadow:inset_0_0_0_1px_light-dark(rgb(15_23_42/8%),transparent),0_1px_2px_#00000014,0_3px_8px_#0000000a]
        [transition:background-color_100ms_ease,scale_160ms_cubic-bezier(0.23,1,0.32,1)] enabled:active:scale-[0.97] motion-reduce:enabled:active:scale-100
        focus-visible:outline-[1.5px] focus-visible:outline-offset-[3px] focus-visible:outline-gray-400
        disabled:cursor-default disabled:opacity-50 ${primary ? PRIMARY : SURFACE} ${className}`} />
  );
}
