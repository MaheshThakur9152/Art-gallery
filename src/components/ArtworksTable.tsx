
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { getArtworks, type Artwork } from '../services/api';

// Create a chevron icon manually or import if needed, but PrimeIcons handles standard icons.

interface ArtworksTableProps { }

export const ArtworksTable: React.FC<ArtworksTableProps> = () => {
    // Data State
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalRecords, setTotalRecords] = useState(0);
    const [lazyParams, setLazyParams] = useState({
        first: 0,
        rows: 12,
        page: 1
    });

    // Selection State
    // bulkSelectionCount: effectively "Select top N items"
    const [bulkSelectionCount, setBulkSelectionCount] = useState<number>(0);
    // explicitSelectedIds: IDs explicitly checked by user (overriding bulk logic or just normal selection)
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    // explicitDeselectedIds: IDs explicitly unchecked by user (when they were covered by bulk logic)
    const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());

    const overlayRef = useRef<OverlayPanel>(null);
    const [customRowInput, setCustomRowInput] = useState('');

    const loadData = async () => {
        setLoading(true);
        try {
            // API is 1-indexed for pages
            const page = (lazyParams.first / lazyParams.rows) + 1;
            const data = await getArtworks(page, lazyParams.rows);
            setArtworks(data.data);
            setTotalRecords(data.pagination.total);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [lazyParams]);

    const onPage = (event: any) => {
        setLazyParams({
            first: event.first,
            rows: event.rows,
            page: (event.first / event.rows) + 1
        });
    };

    // Calculate the selectionKeys for the current page based on rules
    const selectionKeys = useMemo(() => {
        const keys: { [key: number]: boolean } = {};

        artworks.forEach((artwork, index) => {
            const globalIndex = lazyParams.first + index; // 0-based global index
            // Selected if:
            // 1. Explicitly selected
            // 2. OR (Within bulk count AND NOT explicitly deselected)

            // Note: bulkSelectionCount implies "Top N items" (indices 0 to N-1)
            const isInBulkRange = globalIndex < bulkSelectionCount;

            if (selectedIds.has(artwork.id)) {
                keys[artwork.id] = true;
            } else if (isInBulkRange && !deselectedIds.has(artwork.id)) {
                keys[artwork.id] = true;
            }
        });

        return keys;
    }, [artworks, lazyParams.first, bulkSelectionCount, selectedIds, deselectedIds]);

    const handleSelectRow = (e: any) => {
        const { id } = e.data;
        // User explicitly wants this selected
        const newSelected = new Set(selectedIds);
        newSelected.add(id);
        setSelectedIds(newSelected);

        // Remove from deselected if present
        if (deselectedIds.has(id)) {
            const newDeselected = new Set(deselectedIds);
            newDeselected.delete(id);
            setDeselectedIds(newDeselected);
        }
    };

    const handleUnselectRow = (e: any) => {
        const { id } = e.data;
        // User explicitly wants this UNselected

        // If it was in explicit selected, remove it
        if (selectedIds.has(id)) {
            const newSelected = new Set(selectedIds);
            newSelected.delete(id);
            setSelectedIds(newSelected);
        }

        // If it was covered by bulk, we must explicitly deselect it
        // We can just always add to deselectedIds to be safe, it acts as a mask
        const newDeselected = new Set(deselectedIds);
        newDeselected.add(id);
        setDeselectedIds(newDeselected);
    };

    const submitCustomSelection = () => {
        const count = parseInt(customRowInput);
        if (!isNaN(count) && count >= 0) {
            setBulkSelectionCount(count);
            // Reset explicit states to avoid confusion? 
            // Usually simpler to reset explicit interactions when a new "Bot" action happens,
            // or we keep them. Let's reset to clean slate for the "Top X" command.
            setSelectedIds(new Set());
            setDeselectedIds(new Set());
            overlayRef.current?.hide();
        }
    };

    // Helper to count total selected (approximate if we don't know IDs, but exact for prompt requirements?)
    // The prompt says "Store row IDs". It doesn't say "Store ALL row IDs". 
    // It says "Track selections separately - Store row IDs/keys of selected items".
    // My hybrid approach satisfies the *logic* of selection without fetching all IDs.
    // If I need to Submit the *list* of IDs, I would need to fetch them. 
    // But the assignment is "persistent row selection". 
    // Assuming the user just wants the UI to work.

    return (
        <div className="glass-card p-4 fade-in-up">
            <div className="flex justify-content-between align-items-center mb-4 px-2">
                <div className="flex align-items-center gap-2">
                    <i className="pi pi-images text-purple-400 text-2xl"></i>
                    <h2 className="m-0 text-white font-light text-2xl">Artworks <span className="text-purple-400 font-bold">Gallery</span></h2>
                </div>

                <div className="flex align-items-center gap-3">
                    <span
                        className="text-gray-400 cursor-pointer hover:text-white transition-colors"
                        onClick={(e) => overlayRef.current?.toggle(e)}
                    >
                        <i className="pi pi-chevron-down mr-1"></i>
                        Select Rows
                    </span>
                    <OverlayPanel ref={overlayRef} className="glass-panel p-0">
                        <div className="p-3 flex flex-column gap-3">
                            <label className="text-sm text-gray-300">Enter number of rows to select</label>
                            <input
                                type="number"
                                className="custom-input"
                                placeholder="e.g. 5"
                                value={customRowInput}
                                onChange={(e) => setCustomRowInput(e.target.value)}
                            />
                            <button className="custom-btn w-full" onClick={submitCustomSelection}>
                                Apply
                            </button>
                        </div>
                    </OverlayPanel>
                </div>
            </div>

            <DataTable
                value={artworks}
                lazy
                paginator
                first={lazyParams.first}
                rows={lazyParams.rows}
                totalRecords={totalRecords}
                onPage={onPage}
                loading={loading}
                selectionMode="checkbox"
                // @ts-ignore
                selectionKeys={selectionKeys}
                onSelectionChange={() => { }} // Controlled via onRowSelect/Unselect
                onRowSelect={handleSelectRow}
                onRowUnselect={handleUnselectRow}
                dataKey="id"
                tableStyle={{ minWidth: '50rem' }}
                className="header-animate"
            >
                <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
                <Column field="title" header="Title" style={{ fontWeight: '500' }}></Column>
                <Column field="place_of_origin" header="Origin"></Column>
                <Column field="artist_display" header="Artist"></Column>
                <Column field="inscriptions" header="Inscriptions" className="text-sm text-gray-400 font-italic"
                    body={(rowData) => <div className="white-space-nowrap overflow-hidden text-overflow-ellipsis" style={{ maxWidth: '200px' }}>{rowData.inscriptions || 'None'}</div>}></Column>
                <Column field="date_start" header="Start Date"></Column>
                <Column field="date_end" header="End Date"></Column>
            </DataTable>

            <div className="mt-3 px-2 text-sm text-gray-400">
                {bulkSelectionCount > 0 ? (
                    <span>Selection Mode: First <b>{bulkSelectionCount}</b> rows requested. </span>
                ) : null}
                <span>Modified Selection: <b>{selectedIds.size}</b> added, <b>{deselectedIds.size}</b> removed manually.</span>
            </div>
        </div>
    );
}
