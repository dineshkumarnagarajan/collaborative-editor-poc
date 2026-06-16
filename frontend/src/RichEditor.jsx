import React, { useEffect, useRef } from 'react';

function RichEditor({ value, onChange, placeholder }) {
    const ref = useRef(null);

    useEffect(() => {
        if (!ref.current) return;
        const html = value || '';
        if (ref.current.innerHTML !== html) ref.current.innerHTML = html;
    }, [value]);

    const handleInput = () => {
        if (!ref.current) return;
        onChange(ref.current.innerHTML);
    };

    const exec = (cmd) => {
        document.execCommand(cmd, false, null);
        ref.current && ref.current.focus();
        handleInput();
    };

    return (
        <div className="rich-editor">
            <div className="toolbar" role="toolbar">
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('bold')}>B</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('italic')}>I</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('underline')}>U</button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('insertUnorderedList')}>•</button>
            </div>

            <div
                ref={ref}
                className="editor"
                contentEditable
                onInput={handleInput}
                data-placeholder={placeholder || ''}
                suppressContentEditableWarning
            ></div>
        </div>
    );
}

export default RichEditor;
