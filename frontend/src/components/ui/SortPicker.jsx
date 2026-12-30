import { IconSortDescending } from "@tabler/icons-react";

import { filterStyle, filterWrap } from "../../utils/styles";

import DroppingDown from "./DroppingDown";

export default function SortPicker({ heads, value, all = "Newest first", onChange }) {
  return (
    <div className={`md:hidden ${filterWrap}`}>
      <DroppingDown
        value={value}
        all={all}
        options={heads.filter(({ sortLabel }) => sortLabel).map(({ id, sortLabel }) => ({ value: id, label: sortLabel }))}
        icon={<IconSortDescending size={20} className="text-gray-400" />}
        className={`${filterStyle} w-full px-3 text-sm`}
        onChange={onChange}
      />
    </div>
  )
}