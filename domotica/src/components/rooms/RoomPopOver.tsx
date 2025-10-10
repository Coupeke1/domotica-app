"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

export const statuses = [
    "living",
    "bedroom",
    "kitchen",
    "bathroom",
    "office",
    "other",
] as const


export type RoomType = typeof statuses[number]

type Status = {
    value: RoomType
    label: string
}

const statusObjects: Status[] = statuses.map((value) => ({
    value,
    label: value,
}))


export function RoomComboboxPopover({
                                        value,
                                        onChange,
                                    }: {
    value?: RoomType
    onChange: (value: RoomType) => void
}) {
    const [open, setOpen] = React.useState(false)
    const selectedStatus = statusObjects.find((s) => s.value === value) ?? null

    return (
        <div className="grid w-full max-w-sm items-center gap-2">
            <p className="flex items-center gap-2 text-sm leading-none font-medium select-none">
                Type
            </p>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button variant="outline" className="max-w-sm justify-start">
                        {selectedStatus ? selectedStatus.label : "+ selecteer type"}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0" side="right" align="start">
                    <Command>
                        <CommandInput placeholder="zoek type..." />
                        <CommandList>
                            <CommandEmpty>Geen resultaten gevonden.</CommandEmpty>
                            <CommandGroup>
                                {statusObjects.map((status) => (
                                    <CommandItem
                                        key={status.value}
                                        value={status.value}
                                        onSelect={(v) => {
                                            onChange(v as RoomType)
                                            setOpen(false)
                                        }}
                                    >
                                        {status.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}
