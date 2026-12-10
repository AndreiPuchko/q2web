import React from 'react';
import Q2Widget from './Widget';
import { Q2WidgetProps } from './Widget';
// import { } from "./Combo.css"
import "./Combo.css"

interface Q2ComboProps extends Q2WidgetProps { }

interface Q2ComboState {
    value: string;
    showList: boolean;
    filtered: string[];
    skipFiltering: boolean;
    highlightedIndex: number;
    dropdownAbove: boolean;
    dropdownMaxHeight: number;
}

export class Q2Combo extends Q2Widget<Q2ComboProps, Q2ComboState> {
    inputRef: React.RefObject<HTMLInputElement | null>;
    wrapperRef: React.RefObject<HTMLDivElement | null>;
    dropdownRef: React.RefObject<HTMLUListElement | null>;
    values: Array<string>;

    constructor(props: Q2ComboProps) {
        super(props);
        this.values = this.props.column.pic.split(';');
        this.state = {
            value: this.props.column.data,
            showList: false,
            filtered: this.values,
            skipFiltering: false,
            highlightedIndex: -1,
            dropdownAbove: true,
            dropdownMaxHeight: -1,
        };
        this.inputRef = React.createRef();
        this.wrapperRef = React.createRef();
        this.dropdownRef = React.createRef();
        this.updateDropdownPosition();
    }

    componentDidUpdate(prevProps: Q2ComboProps) {
        if (this.props.column?.data !== prevProps.column?.data && this.props.column?.data !== this.state.value) {
            const value = this.props.column.data;
            this.setState({ value, showList: false });
        }
    }

    filterValues = (input: string) => {
        const { skipFiltering } = this.state;
        if (skipFiltering)
            return this.values
        return this.values.filter((v) =>
            v.toLowerCase().includes(input.toLowerCase())
        );
    };

    updateDropdownPosition = () => {
        const wrapper = this.wrapperRef.current;
        const dropdown = this.dropdownRef.current;

        if (!wrapper || !dropdown) return;

        const rect = wrapper.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        // const viewportWidth = window.innerWidth;

        const spaceBelow = viewportHeight - rect.bottom;
        const spaceAbove = rect.top;

        const maxHeight = 150;
        let dropdownAbove = false;
        let dropdownMaxHeight = maxHeight;

        if (spaceBelow < maxHeight && spaceAbove > spaceBelow) {
            dropdownAbove = true;
            dropdownMaxHeight = Math.min(spaceAbove - 10, maxHeight);
        } else {
            dropdownMaxHeight = Math.min(spaceBelow - 10, maxHeight);
        }

        const width = rect.width;
        const left = rect.left;
        const top = dropdownAbove ? undefined : rect.bottom;
        const bottom = dropdownAbove ? viewportHeight - rect.top : undefined;

        this.setState({ dropdownAbove, dropdownMaxHeight }, () => {
            Object.assign(dropdown.style, {
                position: 'fixed', // position relative to viewport
                top: top !== undefined ? `${top}px` : 'auto',
                bottom: bottom !== undefined ? `${bottom}px` : 'auto',
                left: `${left}px`,
                width: `${width}px`,
                maxHeight: `${dropdownMaxHeight}px`,
                overflowY: 'auto',
                zIndex: 1000,
            });
        });
    };


    handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const filtered = this.filterValues(value);
        // console.log(this.values)
        this.setState({
            value,
            filtered,
            showList: true,
            skipFiltering: false,
            highlightedIndex: -1,
        }, () => {
            this.changed(value)
        });
    };

    handleItemClick = (value: string) => {
        this.setState({
            value,
            showList: false,
            highlightedIndex: -1,
            filtered: this.filterValues(value),
        }, () => {
            this.changed(value)
            if (typeof this.props.column.valid === "function") {
                this.props.column.valid(this.props.form);
            }

        });
    };

    // handleFocus = () => {
    //     this.setState({
    //         showList: true,
    //         filtered: this.filterValues(this.state.value),
    //     }, () => this.updateDropdownPosition());
    // };

    handleBlur = () => {
        setTimeout(() => this.setState({ showList: false }), 100);
    };

    handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const { highlightedIndex, filtered } = this.state;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            this.setState({
                highlightedIndex: (highlightedIndex + 1) % filtered.length,
                showList: true,
            });
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            this.setState({
                highlightedIndex:
                    (highlightedIndex - 1 + filtered.length) % filtered.length,
                showList: true,
            });
        } else if (e.key === 'Enter') {
            if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
                this.handleItemClick(filtered[highlightedIndex]);
            } else {
                this.setState({ showList: false });
            }
        } else if (e.key === 'Escape') {
            this.setState({ showList: false, highlightedIndex: -1 });
        }
    };

    handleClear = () => {
        this.setState({
            value: '',
            filtered: this.values,
            showList: true,
            highlightedIndex: -1,
        }, () => {
            this.changed('')
            this.inputRef.current?.focus()
            this.updateDropdownPosition()
        });

    };

    toggleDropdown = () => {
        const { showList, value } = this.state;
        const filterOff = !showList;
        this.setState({
            skipFiltering: filterOff,
            showList: filterOff,
            filtered: filterOff ? this.values : this.filterValues(value),
        }, () => this.updateDropdownPosition());
        this.inputRef.current?.focus();
    };

    render() {
        const { value, showList, filtered, highlightedIndex } = this.state;
        // let style = this.props.column.style ? this.props.column.style : {};
        // console.log(style)
        let style: React.CSSProperties = {};
        style = { ...style, ...this.props.column?.style }
        const className = this.props.column.class;

        return (
            <div className={`Q2Combo ${className}`} ref={this.wrapperRef} style={style}>
                <input
                    ref={this.inputRef}
                    value={value}
                    onChange={this.handleInputChange}
                    onBlur={this.handleBlur}
                    onKeyDown={this.handleKeyDown}
                    style={{ flex: "1 auto", width: '100%' }}
                />
                {value && (
                    <button className='Clear'
                        onClick={this.handleClear}
                        title="Clear"
                    >
                        ×
                    </button>
                )}
                <button
                    onClick={this.toggleDropdown}
                    tabIndex={-1}
                    title="Toggle dropdown"
                >
                    ▼
                </button>
                {showList && filtered.length > 0 && (
                    <ul
                        ref={this.dropdownRef}
                        className="combo-list"
                        style={{
                            position: 'absolute',
                            [this.state.dropdownAbove ? 'bottom' : 'top']: '100%',
                            left: 0,
                            right: 0,
                            border: '1px solid #ccc',
                            backgroundColor: 'white',
                            listStyle: 'none',
                            margin: 0,
                            padding: 0,
                            maxHeight: `${this.state.dropdownMaxHeight}px`,
                            overflowY: 'auto',
                            boxSizing: 'border-box',
                            zIndex: 500,
                        }}
                    >
                        {filtered.map((item: string, idx: number) => (
                            <li className={`Q2Combo-item ${idx === highlightedIndex ? ' selected' : ''}`}
                                key={idx}
                                onMouseDown={() => this.handleItemClick(item)}
                                style={{
                                    // backgroundColor: idx === highlightedIndex ? '#eee' : 'white',
                                }}
                            >
                                {item}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        );
    }
}

export default Q2Combo;
