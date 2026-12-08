
import { useEffect, useRef, useState } from "react";

const DOCUMENT_API = "http://localhost:8084";

export default function ImageEditor({ document, uploadedByUserId, onSaved, onClose }) {
    const canvasRef = useRef(null);
    const imageRef = useRef(null);
    const drawingRef = useRef(false);
    const historyRef = useRef([]);

    const [tool, setTool] = useState("draw");
    const [text, setText] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [color, setColor] = useState("#ff0000");
    const [lineWidth, setLineWidth] = useState(4);

    useEffect(() => {
        const image = new Image();

        image.onload = () => {
            const canvas = canvasRef.current;

            if (!canvas) return;

            const maxWidth = 1200;
            const scale = Math.min(1, maxWidth / image.naturalWidth);

            canvas.width = Math.round(image.naturalWidth * scale);
            canvas.height = Math.round(image.naturalHeight * scale);

            const context = canvas.getContext("2d");
            context.drawImage(image, 0, 0, canvas.width, canvas.height);

            imageRef.current = image;
            historyRef.current = [context.getImageData(0, 0, canvas.width, canvas.height)];
        };

        image.onerror = () => {
            setError("Could not load the image");
        };

        image.crossOrigin = "anonymous";
        image.src = `${DOCUMENT_API}/api/documents/${document.id}`;

        return () => {
            image.onload = null;
            image.onerror = null;
        };
    }, [document.id]);

    function getPosition(event) {
        const canvas = canvasRef.current;
        const rectangle = canvas.getBoundingClientRect();

        return {
            x: (event.clientX - rectangle.left) * (canvas.width / rectangle.width),
            y: (event.clientY - rectangle.top) * (canvas.height / rectangle.height)
        };
    }

    function saveHistory() {
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");

        historyRef.current.push(context.getImageData(0, 0, canvas.width, canvas.height));
    }

    function startDrawing(event) {
        if (tool !== "draw") return;

        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        const position = getPosition(event);

        canvas.setPointerCapture(event.pointerId);

        drawingRef.current = true;
        context.beginPath();
        context.moveTo(position.x, position.y);
        context.strokeStyle = color;
        context.lineWidth = lineWidth;
        context.lineCap = "round";
        context.lineJoin = "round";
    }

    function draw(event) {
        if (!drawingRef.current) return;

        const context = canvasRef.current.getContext("2d");
        const position = getPosition(event);

        context.lineTo(position.x, position.y);
        context.stroke();
    }

    function stopDrawing() {
        if (!drawingRef.current) return;

        drawingRef.current = false;
        saveHistory();
    }

    function addText(event) {
        if (tool !== "text" || !text.trim()) return;

        const context = canvasRef.current.getContext("2d");
        const position = getPosition(event);

        context.fillStyle = color;
        context.font = "bold 24px Arial";
        context.fillText(text, position.x, position.y);

        saveHistory();
        setText("");
        setSuccess("Text added to image");
    }

    function undo() {
        if (historyRef.current.length < 2) return;

        historyRef.current.pop();

        const previous = historyRef.current[historyRef.current.length - 1];
        const context = canvasRef.current.getContext("2d");

        context.putImageData(previous, 0, 0);
    }

    async function saveImage() {
        const canvas = canvasRef.current;

        if (!canvas || !imageRef.current) {
            setError("The image has not finished loading");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const blob = await new Promise((resolve) => {
                canvas.toBlob(resolve, "image/png");
            });

            if (!blob) {
                throw new Error("Could not create the edited image");
            }

            const originalName = document.file_name.replace(/\.[^/.]+$/, "");
            const fileName = `${originalName}-edited.png`;

            const response = await fetch(
                `${DOCUMENT_API}/api/documents/${document.id}/edited?uploadedByUserId=${uploadedByUserId}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "image/png",
                        "X-File-Name": encodeURIComponent(fileName)
                    },
                    body: blob
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not save the edited image");
            }

            setSuccess("Edited image saved successfully");
            await onSaved();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="image-editor">
            <div className="image-editor-heading">
                <div>
                    <h3>Edit image</h3>
                    <p>{document.file_name}</p>
                </div>

                <button type="button" onClick={onClose}>
                    Close editor
                </button>
            </div>

            <div className="image-editor-toolbar">
                <button
                    type="button"
                    className={tool === "draw" ? "active" : ""}
                    onClick={() => setTool("draw")}
                >
                    Draw
                </button>

                <button
                    type="button"
                    className={tool === "text" ? "active" : ""}
                    onClick={() => setTool("text")}
                >
                    Add text
                </button>

                <button
                    type="button"
                    onClick={undo}
                    disabled={historyRef.current.length < 2}
                >
                    Undo
                </button>

                <label>
                    Color
                    <input
                        type="color"
                        value={color}
                        onChange={(event) => setColor(event.target.value)}
                    />
                </label>

                <label>
                    Brush size
                    <input
                        type="range"
                        min="1"
                        max="20"
                        value={lineWidth}
                        onChange={(event) => setLineWidth(Number(event.target.value))}
                    />
                </label>
            </div>

            {tool === "text" && (
                <div className="image-editor-text">
                    <input
                        type="text"
                        placeholder="Enter text"
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                    />
                    <p>Click to place text on image</p>
                </div>
            )}

            {error && <p className="documents-error">{error}</p>}
            {success && <p className="documents-success">{success}</p>}

            <div className="image-editor-canvas-container">
                <canvas
                    ref={canvasRef}
                    onPointerDown={(event) => {
                        if (tool === "draw") {
                            startDrawing(event);
                        } else {
                            addText(event);
                        }
                    }}
                    onPointerMove={draw}
                    onPointerUp={stopDrawing}
                    onPointerCancel={stopDrawing}
                    onPointerLeave={stopDrawing}
                />
            </div>

            <button
                type="button"
                className="image-editor-save"
                onClick={saveImage}
                disabled={saving}
            >
                {saving ? "Saving..." : "Save edited image"}
            </button>
        </section>
    );
}
