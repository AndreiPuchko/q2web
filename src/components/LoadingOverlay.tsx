import "./LoadingOverlay.css";

interface LoadingOverlayProps {
    visible: boolean;
    text?: string;
}

export default function LoadingOverlay({
    visible,
    text = "Loading..."
}: LoadingOverlayProps) {
    if (!visible) {
        return null;
    }

    return (
        <div className="loading-overlay">
            <div className="loading-dialog">
                <div className="loading-spinner" />
                <div className="loading-text">
                    {text}
                </div>
            </div>
        </div>
    );
}

