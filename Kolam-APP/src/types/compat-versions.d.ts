// Temporary compatibility declarations for versioned import specifiers
// Some files mistakenly import packages with explicit version suffixes
// (e.g. "lucide-react@0.487.0"). Declare those module names here
// as `any` to allow incremental fixes without changing every file.

declare module "@radix-ui/react-slot@1.1.2";
declare module "@radix-ui/react-tooltip@1.1.8";
declare module "@radix-ui/react-toggle@1.1.2";
declare module "class-variance-authority@0.7.1";
declare module "@radix-ui/react-toggle-group@1.1.2";
declare module "@radix-ui/react-tabs@1.1.3";
declare module "@radix-ui/react-switch@1.1.3";
declare module "next-themes@0.4.6";
declare module "sonner@2.0.3";
declare module "@radix-ui/react-slider@1.2.3";
declare module "react-resizable-panels@2.1.7";
declare module "@radix-ui/react-radio-group@1.2.3";
declare module "@radix-ui/react-progress@1.1.2";
declare module "@radix-ui/react-popover@1.1.6";
declare module "embla-carousel-react@8.6.0";
declare module "react-day-picker@8.10.1";
declare module "input-otp@1.4.2";
declare module "recharts@2.15.2";
declare module "cmdk@1.1.1";
declare module "vaul@1.1.2";
declare module "@radix-ui/react-dialog@1.1.6";
declare module "@radix-ui/react-separator@1.1.2";
declare module "@radix-ui/react-select@2.1.6";
declare module "@radix-ui/react-scroll-area@1.2.3";
declare module "react-day-picker@8.10.1";
declare module "lucide-react@0.487.0";

// Fallback for any other versioned specifiers (broad stroke)
// Broader fallback: treat any import that contains an @ and version as a module
declare module "*@*";

// Video file module declarations
declare module '*.mp4' {
  const src: string;
  export default src;
}

declare module '*.webm' {
  const src: string;
  export default src;
}

declare module '*.mov' {
  const src: string;
  export default src;
}