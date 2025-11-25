import React from 'react';

export type CardVariant = 'default' | 'elevated' | 'bordered' | 'ghost';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps {
    variant?: CardVariant;
    padding?: CardPadding;
    hover?: boolean;
    clickable?: boolean;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

const Card: React.FC<CardProps> = ({
    variant = 'default',
    padding = 'md',
    hover = false,
    clickable = false,
    children,
    className = '',
    onClick
}) => {
    const baseStyles = "bg-white dark:bg-gray-800 transition-all";

    const variants: Record<CardVariant, string> = {
        default: "rounded-xl",
        elevated: "rounded-xl shadow-md hover:shadow-lg",
        bordered: "rounded-xl border border-gray-200 dark:border-gray-700",
        ghost: "rounded-xl bg-transparent"
    };

    const paddings: Record<CardPadding, string> = {
        none: "",
        sm: "p-4",
        md: "p-6",
        lg: "p-8"
    };

    const interactiveStyles = hover
        ? "hover:shadow-lg hover:scale-[1.02] cursor-pointer"
        : clickable
            ? "cursor-pointer"
            : "";

    return (
        <div
            onClick={onClick}
            className={`${baseStyles} ${variants[variant]} ${paddings[padding]} ${interactiveStyles} ${className}`}
        >
            {children}
        </div>
    );
};

export default Card;
