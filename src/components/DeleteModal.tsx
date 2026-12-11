
import { useTranslation } from "react-i18next";
import Button from "./ui/Button";


interface DeleteModalData {
    onDeleteClick: () => void;
    onClose: () => void
}

const DeleteModal = ({ onDeleteClick, onClose }: DeleteModalData) => {
    const { t } = useTranslation()
    const modalButtonClass = 'text-[10px] md:text-[13px]';

    return (
        <form noValidate>
            <div className="p-4">
                <p>{t('deleteModal.text')}</p>
            </div>

            <footer className="flex justify-end items-center gap-3 border-t border-border-warm p-4">
                <Button
                    type="button"
                    variant="secondary"
                    className={modalButtonClass}
                    onClick={() => {
                        onDeleteClick();
                        onClose();
                    }}
                >
                    {t('delete')}
                </Button>
                <Button
                    type="button"
                    onClick={onClose}
                    className={modalButtonClass}
                >
                    {t('cancel')}
                </Button>
            </footer>
        </form>
    )
}

export default DeleteModal