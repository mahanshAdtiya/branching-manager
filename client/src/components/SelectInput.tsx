import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '@/components/ui/select';
  import { Button } from '@/components/ui/button';
  import NoDataAnimation from '@/components/NoDataAnimation';
  import { Label } from '@/components/ui/label';
  
  interface SelectInputProps<T> {
    label: string;
    data: T[];
    labelKey: string;
    valueKey: string;
    value?: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    emptyTitle?: string;
    emptySubtitle?: string;
    onAdd?: () => void;
    addButtonLabel?: string;
  }
  
  export default function SelectInput<T extends Record<string, any>>({
    label,
    data = [],
    labelKey,
    valueKey,
    value,
    onChange,
    placeholder = 'Select...',
    disabled = false,
    className = '',
    emptyTitle = 'No Data Available',
    emptySubtitle = 'Please add data to proceed.',
    onAdd,
    addButtonLabel = 'Add New',
  }: SelectInputProps<T>) {
    const safeData = Array.isArray(data) ? data : [];
  
    if (safeData.length === 0) {
      return (
        <div className="flex flex-col md:flex-row items-center justify-between">
          {/* Left Side: Text + Button */}
          <div className="flex-1 text-left">
            <h2 className="text-2xl font-semibold text-rose-600 dark:text-rose-400">
              {emptyTitle}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">{emptySubtitle}</p>
            {onAdd && (
              <Button className="cursor-pointer  mt-4" onClick={onAdd}>
                {addButtonLabel}
              </Button>
            )}
          </div>
  
          {/* Right Side: Lottie Animation */}
          <div className="flex-1 flex justify-center">
            <NoDataAnimation title="" subtitle="" animationData="/animations/no-data.json" />
          </div>
        </div>
      );
    }
  
    return (
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <Label className="text-gray-600 dark:text-gray-300 text-lg mb-2 block text-left">
          {label}
        </Label>
        <SelectTrigger className={`w-full ${className}`}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="w-full">
          {safeData.map((item) => (
            <SelectItem key={String(item[valueKey])} value={String(item[valueKey])}>
              {String(item[labelKey])}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }