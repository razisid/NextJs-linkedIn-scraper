'use client';
import { useState } from 'react';
import { Pagination } from 'flowbite-react';

function MyPagination({
    startPage=1,
    totalPages=100,
    pageChange=()=>{}
}) {
  const [currentPage, setCurrentPage] = useState(startPage);

  return (
    <Pagination
      currentPage={currentPage}
      onPageChange={page=>{
        setCurrentPage(page)
        pageChange()
    }}
      totalPages={totalPages}
    />
  )
}

export default MyPagination

