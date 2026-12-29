import { useState } from 'react';
import { Button } from '@app/components/button';
import { accountDelete } from '@app/api/account';
import { showAlert } from '@app/helper/alert';
import { useTranslation } from '@app/helper/translate';
import { useAccount } from '@app/queries/all';

interface DeleteAccountButtonProps {
    /** For users without a login: "account" means nothing to them, so the page words it differently. */
    label?: string;
    title?: string;
    note?: string;
    onDeleted?: () => void;
}

// Outside the component, like the purchase on the support page: React Compiler skips components with try/catch.
async function deleteOnServer(): Promise<{ error?: string }> {
    try {
        const response = await accountDelete();
        // The backend answers a failed deletion with 200 and result: 'error'.
        return response?.result === 'success' ? {} : { error: response?.error?.message ?? 'Deletion failed' };
    } catch (e: any) {
        return { error: e?.message ?? 'Deletion failed' };
    }
}

/** Deletes the account of the current session, after a confirmation, and signs out. */
export function DeleteAccountButton({ label, title, note, onDeleted }: DeleteAccountButtonProps) {
    const getTranslation = useTranslation();
    const account = useAccount();
    const [deleting, setDeleting] = useState(false);

    const deleteAccount = async () => {
        setDeleting(true);
        const { error } = await deleteOnServer();
        if (error) {
            setDeleting(false);
            showAlert(label ?? getTranslation('account.action.delete'), error);
            return;
        }
        await account.logout();
        setDeleting(false);
        onDeleted?.();
    };

    const showDeleteDialog = () => {
        showAlert(
            title ?? getTranslation('account.delete.title'),
            note ?? getTranslation('account.delete.note'),
            [
                { text: getTranslation('account.delete.action.cancel'), style: 'cancel' },
                { text: label ?? getTranslation('account.delete.action.delete'), style: 'destructive', onPress: deleteAccount },
            ],
            { cancelable: false }
        );
    };

    return (
        <Button onPress={deleting ? undefined : showDeleteDialog} disabled={deleting} className="self-start">
            {label ?? getTranslation('account.action.delete')}
        </Button>
    );
}
