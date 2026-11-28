import { useEffect, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import {
    Field,
    FieldError,
    FieldLabel,
} from "@/components/ui/field";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    getBarangays,
    getCities,
    getProvinces,
    getRegions,
} from "@/lib/psgc";

const toNode = ({ code, name }) => ({ code, name });

function AddressSelect({
    id,
    label,
    value,
    options,
    placeholder,
    emptyLabel,
    disabled,
    error,
    onChange,
    onBlur,
}) {
    return (
        <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Select
                value={value?.code || undefined}
                onValueChange={(code) => {
                    const option = options.find((item) => item.code === code);
                    onChange(option ? toNode(option) : null);
                }}
                disabled={disabled || options.length === 0}
            >
                <SelectTrigger
                    id={id}
                    className="w-full justify-start data-[placeholder]:text-muted-foreground"
                    onBlur={onBlur}
                    aria-invalid={Boolean(error)}
                >
                    <SelectValue placeholder={options.length ? placeholder : emptyLabel} />
                </SelectTrigger>
                <SelectContent position="popper" className="max-h-64 w-(--radix-select-trigger-width)">
                    {options.map((option) => (
                        <SelectItem key={option.code} value={option.code}>
                            {option.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {error ? <FieldError errors={[{ message: error }]} /> : null}
        </Field>
    );
}

function AddressFields({
    value,
    onChange,
    onBlur,
    disabled = false,
    errors = [],
    idPrefix = "address",
}) {
    const [regions, setRegions] = useState([]);
    const [provinces, setProvinces] = useState([]);
    const [cities, setCities] = useState([]);
    const [barangays, setBarangays] = useState([]);

    const address = value || {};

    useEffect(() => {
        let active = true;
        Promise.all([getRegions(), getProvinces(), getCities()])
            .then(([regionData, provinceData, cityData]) => {
                if (!active) return;
                setRegions(regionData);
                setProvinces(provinceData);
                setCities(cityData);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    const cityCode = address.city_municipality?.code;
    const regionCode = address.region?.code;
    const provinceCode = address.province?.code;

    useEffect(() => {
        if (!cityCode) return undefined;
        let active = true;
        getBarangays()
            .then((data) => {
                if (active) setBarangays(data);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [cityCode]);

    const provinceOptions = useMemo(
        () => provinces.filter((item) => item.regionCode === regionCode),
        [provinces, regionCode],
    );

    const cityOptions = useMemo(() => {
        if (provinceCode) {
            return cities.filter((item) => item.provinceCode === provinceCode);
        }
        return cities.filter((item) => item.regionCode === regionCode);
    }, [cities, provinceCode, regionCode]);

    const barangayOptions = useMemo(
        () => (cityCode ? barangays.filter((item) => item.parentCode === cityCode) : []),
        [barangays, cityCode],
    );

    const patch = (changes) => onChange({ ...address, ...changes });

    const labels = {
        region: "Region",
        province: "Province",
        city_municipality: "City",
        barangay: "Barangay",
        street: "Street",
    };

    const errorFor = (key) => {
        const flat = errors.flat(Infinity).filter(Boolean);
        const match = flat.find((issue) => {
            if (typeof issue === "string") return issue.includes(labels[key]);
            return (
                issue.path?.includes?.(key) ||
                issue.key === key ||
                String(issue.message || "").includes(labels[key])
            );
        });
        if (!match) return undefined;
        return typeof match === "string" ? match : match.message;
    };

    return (
        <div className="grid gap-4">
            <AddressSelect
                id={`${idPrefix}-region`}
                label="Region"
                value={address.region}
                options={regions}
                placeholder="Select region"
                emptyLabel="Region data unavailable"
                disabled={disabled}
                error={errorFor("region")}
                onBlur={onBlur}
                onChange={(region) =>
                    patch({
                        region,
                        province: null,
                        city_municipality: null,
                        barangay: null,
                    })
                }
            />

            <AddressSelect
                id={`${idPrefix}-province`}
                label="Province"
                value={address.province}
                options={provinceOptions}
                placeholder="Select province"
                emptyLabel={address.region ? "No province for this region" : "Select a region first"}
                disabled={disabled}
                error={errorFor("province")}
                onBlur={onBlur}
                onChange={(province) =>
                    patch({ province, city_municipality: null, barangay: null })
                }
            />

            <AddressSelect
                id={`${idPrefix}-city`}
                label="City / Municipality"
                value={address.city_municipality}
                options={cityOptions}
                placeholder="Select city or municipality"
                emptyLabel={address.region ? "No city available" : "Select a region first"}
                disabled={disabled}
                error={errorFor("city_municipality")}
                onBlur={onBlur}
                onChange={(city_municipality) => patch({ city_municipality, barangay: null })}
            />

            <AddressSelect
                id={`${idPrefix}-barangay`}
                label="Barangay"
                value={address.barangay}
                options={barangayOptions}
                placeholder="Select barangay"
                emptyLabel={cityCode ? "Barangays loading or unavailable" : "Select a city first"}
                disabled={disabled}
                error={errorFor("barangay")}
                onBlur={onBlur}
                onChange={(barangay) => patch({ barangay })}
            />

            <Field data-invalid={Boolean(errorFor("street"))}>
                <FieldLabel htmlFor={`${idPrefix}-street`}>Street</FieldLabel>
                <InputGroup>
                    <InputGroupInput
                        id={`${idPrefix}-street`}
                        type="text"
                        placeholder="House no., street, subdivision"
                        value={address.street || ""}
                        onBlur={onBlur}
                        onChange={(event) => patch({ street: event.target.value })}
                        disabled={disabled}
                        aria-invalid={Boolean(errorFor("street"))}
                    />
                    <InputGroupAddon>
                        <MapPin />
                    </InputGroupAddon>
                </InputGroup>
                {errorFor("street") ? (
                    <FieldError errors={[{ message: errorFor("street") }]} />
                ) : null}
            </Field>
        </div>
    );
}

export default AddressFields;
