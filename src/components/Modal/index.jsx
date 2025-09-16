'use client'

import { Button, Modal} from 'flowbite-react';

import Loader from '../Loader'

function GenericModal({
    size='md',
    title,
    children,
    showModal,
    setShowModal,
    cancelButton=true,
}) {

    return (
        <Modal show={showModal} size={size} popup onClose={() => setShowModal(false)}>
            <Modal.Header />
            <Modal.Body>
                <div className="space-y-6">
                    <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                        {title}
                    </h3>
                    {children}
                    {cancelButton &&
                        <div className="w-full flex justify-end gap-3">
                            <Button onClick={() => setShowModal(false)}>Cancel</Button>
                        </div>
                    }
                </div>
            </Modal.Body>
        </Modal>
    );
}

export default GenericModal