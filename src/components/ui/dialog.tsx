"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { AnimatePresence, motion } from "framer-motion"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

// ---------------------------------------------------------------------------
// Context – passes `open` from Dialog root to DialogContent
// ---------------------------------------------------------------------------

const DialogOpenContext = React.createContext<boolean>(false)

// ---------------------------------------------------------------------------
// Animation constants
// ---------------------------------------------------------------------------

const MODAL_TRANSITION = {
  x: { type: "spring" as const, damping: 22, stiffness: 350 },
  y: { type: "spring" as const, damping: 22, stiffness: 350 },
  scale: { type: "spring" as const, damping: 16, stiffness: 300 },
  opacity: { type: "tween" as const, duration: 0.2, ease: "easeOut" as const },
}

const MODAL_EXIT_TRANSITION = {
  type: "tween" as const,
  duration: 0.25,
  ease: [0.55, 0.055, 0.675, 0.19] as [number, number, number, number],
}

const BACKDROP_TRANSITION = {
  opacity: { type: "tween" as const, duration: 0.35, ease: "easeOut" as const },
  backdropFilter: { type: "tween" as const, duration: 0.45, ease: "easeOut" as const },
}

const DIALOG_ITEM_VARIANTS = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { type: "tween" as const, duration: 0.35, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
}

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

function Dialog({
  open,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return (
    <DialogOpenContext.Provider value={open ?? false}>
      <DialogPrimitive.Root data-slot="dialog" open={open} {...props} />
    </DialogOpenContext.Provider>
  )
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      forceMount
      asChild
      {...props}
    >
      <motion.div
        initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
        animate={{ opacity: 1, backdropFilter: "blur(6px)" }}
        exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
        transition={BACKDROP_TRANSITION}
        className={cn("bg-black/10 fixed inset-0 isolate z-50", className)}
      />
    </DialogPrimitive.Overlay>
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  triggerRef,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
  triggerRef?: React.RefObject<HTMLButtonElement | HTMLElement | null>
}) {
  const isOpen = React.useContext(DialogOpenContext)

  // Compute origin offset from trigger button position (safe DOM read during render).
  // Cache in a ref so the exit animation does not recalculate.
  const originRef = React.useRef({ x: 0, y: 0 })
  if (isOpen && triggerRef?.current) {
    const rect = triggerRef.current.getBoundingClientRect()
    originRef.current = {
      x: rect.left + rect.width / 2 - window.innerWidth / 2,
      y: rect.top + rect.height / 2 - window.innerHeight / 2,
    }
  } else if (isOpen) {
    originRef.current = { x: 0, y: 0 }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <DialogPortal forceMount>
          <DialogOverlay />
          <DialogPrimitive.Content
            data-slot="dialog-content"
            forceMount
            asChild
            {...props}
          >
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.3,
                x: originRef.current.x,
                y: originRef.current.y,
              }}
              animate="animate"
              variants={{
                animate: {
                  opacity: 1,
                  scale: 1,
                  x: 0,
                  y: 0,
                  transition: {
                    ...MODAL_TRANSITION,
                    staggerChildren: 0.04,
                    delayChildren: 0.15,
                  },
                },
              }}
              exit={{
                opacity: 0,
                scale: 0.92,
                y: 15,
                transition: MODAL_EXIT_TRANSITION,
              }}
              className={cn(
                "bg-background ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-6 rounded-xl p-6 text-sm ring-1 sm:max-w-md fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none",
                className
              )}
            >
              {children}
              {showCloseButton && (
                <DialogPrimitive.Close data-slot="dialog-close" asChild>
                  <Button variant="ghost" className="absolute top-4 right-4" size="icon-sm">
                    <XIcon />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogPrimitive.Close>
              )}
            </motion.div>
          </DialogPrimitive.Content>
        </DialogPortal>
      )}
    </AnimatePresence>
  )
}

// ---------------------------------------------------------------------------
// DialogItem – staggered child wrapper
// ---------------------------------------------------------------------------

function DialogItem({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <motion.div
      data-slot="dialog-item"
      variants={DIALOG_ITEM_VARIANTS}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// Layout helpers
// ---------------------------------------------------------------------------

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("gap-2 flex flex-col", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("leading-none font-medium", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogItem,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
