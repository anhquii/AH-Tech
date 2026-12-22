import { useEffect, useState } from 'react';

/** Số món trên nút Giỏ hàng. Số ban đầu do MasterPage đưa vào. Từ 10 món trở lên ghi 9+, giỏ trống thì ẩn. */
export default function CartBadge({ count }) {
  const [value, setValue] = useState(Number(count));

  useEffect(() => {
    const onChange = (event) => setValue(event.detail);
    window.addEventListener('cart-changed', onChange);
    return () => window.removeEventListener('cart-changed', onChange);
  }, []);

  return <>{value > 9 ? '9+' : value || ''}</>;
}
