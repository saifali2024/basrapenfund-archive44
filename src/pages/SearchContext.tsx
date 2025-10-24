import { createContext, useContext, useState } from 'react';
import { Department } from '@/types/department';

interface SearchContextType {
  selectedDepartment: Department | null;
  setSelectedDepartment: (department: Department | null) => void;
}

const SearchContext = createContext<SearchContextType>({
  selectedDepartment: null,
  setSelectedDepartment: () => {},
});

export const useSearchContext = () => useContext(SearchContext);

export const SearchProvider = ({ children }: { children: React.ReactNode }) => {
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);

  return (
    <SearchContext.Provider value={{ selectedDepartment, setSelectedDepartment }}>
      {children}
    </SearchContext.Provider>
  );
};