import React from "react";
import { AlertCircle, CheckCircle, Info, AlertTriangle, Loader2 } from "lucide-react";

// ── Button ──────────────────────────────────────────────────────────────────
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white border border-blue-700 disabled:bg-blue-300 disabled:border-blue-300",
  secondary:
    "bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 border border-gray-300 disabled:text-gray-400",
  ghost:
    "bg-transparent hover:bg-gray-100 active:bg-gray-200 text-gray-600 border border-transparent",
  danger:
    "bg-white hover:bg-red-50 active:bg-red-100 text-red-600 border border-red-300 disabled:text-red-300",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1 text-xs",
  md: "px-4 py-1.5 text-sm",
};

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  icon,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center gap-1.5 font-medium rounded transition-colors duration-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : icon ? (
        <span className="flex-shrink-0 w-3.5 h-3.5 flex items-center">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}

// ── Badge ────────────────────────────────────────────────────────────────────
type BadgeVariant = "default" | "blue" | "green" | "amber" | "red" | "teal" | "gray";

const badgeStyles: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700",
  blue: "bg-blue-50 text-blue-700 border border-blue-200",
  green: "bg-green-50 text-green-700 border border-green-200",
  amber: "bg-amber-50 text-amber-700 border border-amber-200",
  red: "bg-red-50 text-red-700 border border-red-200",
  teal: "bg-teal-50 text-teal-700 border border-teal-200",
  gray: "bg-gray-100 text-gray-600 border border-gray-200",
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "default", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

// ── Alert ────────────────────────────────────────────────────────────────────
type AlertVariant = "error" | "success" | "warning" | "info";

const alertConfig: Record<
  AlertVariant,
  { container: string; icon: React.ReactNode }
> = {
  error: {
    container: "bg-red-50 border-red-200 text-red-800",
    icon: <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />,
  },
  success: {
    container: "bg-green-50 border-green-200 text-green-800",
    icon: <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />,
  },
  warning: {
    container: "bg-amber-50 border-amber-200 text-amber-800",
    icon: <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />,
  },
  info: {
    container: "bg-blue-50 border-blue-200 text-blue-800",
    icon: <Info className="w-4 h-4 text-blue-500 flex-shrink-0" />,
  },
};

interface AlertProps {
  variant?: AlertVariant;
  children: React.ReactNode;
  className?: string;
}

export function Alert({ variant = "info", children, className = "" }: AlertProps) {
  const config = alertConfig[variant];
  return (
    <div
      className={`flex items-start gap-2.5 px-3.5 py-3 rounded border text-sm ${config.container} ${className}`}
    >
      {config.icon}
      <span>{children}</span>
    </div>
  );
}

// ── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
    </div>
  );
}

// ── EmptyState ───────────────────────────────────────────────────────────────
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      {icon && (
        <div className="mb-3 p-3 rounded-full bg-gray-100 text-gray-400">{icon}</div>
      )}
      <p className="text-sm font-semibold text-gray-700">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-gray-500 max-w-xs">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ── FormField ────────────────────────────────────────────────────────────────
interface FormFieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  required,
  hint,
  error,
  children,
  className = "",
}: FormFieldProps) {
  return (
    <div className={`space-y-1 ${className}`}>
      <label className="block text-xs font-medium text-gray-600">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-gray-400">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

// ── Input (shared class helper) ──────────────────────────────────────────────
export const inputCls =
  "w-full border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-100";

export const selectCls =
  "w-full border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 disabled:bg-gray-50 transition-colors duration-100";

// ── Section Header ──────────────────────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  actions,
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-4 ${className}`}>
      <div>
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}

// ── Divider ──────────────────────────────────────────────────────────────────
export function Divider({ className = "" }: { className?: string }) {
  return <hr className={`border-gray-200 ${className}`} />;
}

// ── Panel (replaces glass-panel) ─────────────────────────────────────────────
interface PanelProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export function Panel({ children, className = "", padding = true }: PanelProps) {
  return (
    <div
      className={`bg-white border border-gray-200 rounded-md shadow-xs ${
        padding ? "p-5" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
