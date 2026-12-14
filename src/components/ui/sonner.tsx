"use client"

import { CircleAlert, CircleCheck, Info, Loader2, TriangleAlert } from "lucide-react"
import { Toaster as Sonner, ToasterProps } from "sonner"

// O site é sempre escuro (bg-primary), então o toast não segue o tema do sistema.
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-5 text-accent" />,
        error: <CircleAlert className="size-5 text-red-400" />,
        warning: <TriangleAlert className="size-5 text-amber-400" />,
        info: <Info className="size-5 text-sky-400" />,
        loading: <Loader2 className="size-5 animate-spin text-white/60" />,
      }}
      toastOptions={{
        duration: 7000,
        unstyled: true,
        classNames: {
          toast:
            "font-primary flex w-full items-start gap-3 rounded-lg border border-white/10 border-l-4 bg-[#27272c] p-4 text-white shadow-lg shadow-black/40 sm:w-[356px]",
          icon: "mt-0.5 shrink-0",
          content: "flex flex-col gap-1",
          title: "text-sm font-semibold leading-snug",
          description: "text-xs leading-relaxed text-white/60",
          success: "border-l-accent",
          error: "border-l-red-400",
          warning: "border-l-amber-400",
          info: "border-l-sky-400",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
