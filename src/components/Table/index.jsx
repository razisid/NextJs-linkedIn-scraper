'use client';

import { Table } from 'flowbite-react';

export default function GenericTable({
    titles = [{ id: 1, title: 'title' }],
    data = [{ id: 1, value:'Item 1'}]
}) {
    return (
        <Table>
            <Table.Head>
                {titles?.map(item => {
                    return (
                        <Table.HeadCell key={item.id}>
                            {item?.title}
                        </Table.HeadCell>
                    )
                })}
            </Table.Head>
            <Table.Body className="divide-y">
                {data?.map(item => {
                    return (
                        <Table.Row 
                            key={item?.id}
                            className="bg-white dark:border-gray-700 dark:bg-gray-800"
                        >
                            <Table.Cell className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                                {item?.value}
                            </Table.Cell>
                        </Table.Row>
                    )})
                }
            </Table.Body>
        </Table>
    )
}


