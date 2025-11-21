import type { ApiConnection } from '../types';

const CUD_API_WEBHOOK_URL = 'https://nayt116.app.n8n.cloud/webhook-test/29efac7c-9ccc-4e97-9756-33b90ed681ba';

const WEBHOOK_SUCCESS_MESSAGE = "The data was successfully UPDATED";

interface Callbacks {
    onSuccess: () => void;
    onError: (error: Error) => void;
}

// Maps frontend camelCase to backend snake_case for the payload
const prepareApiPayload = (api: ApiConnection) => {
    const payload: any = {
        id: api.id,
        exchange: api.exchange,
        api_key: api.apiKey,
        api_secret: api.apiSecret,
    };
    if (api.passphrase) {
        payload.passphrase = api.passphrase;
    }
    return payload;
};

// Centralized response handler to robustly check for success
const handleApiResponse = async (response: Response, onSuccess: () => void) => {
    const responseText = await response.text();
    if (!response.ok) {
        throw new Error(responseText || `Webhook request failed with status ${response.status}`);
    }

    try {
        const data = JSON.parse(responseText);
        const result = Array.isArray(data) ? data[0] : data;

        if (result && result.success === true) {
            onSuccess();
        } else {
            throw new Error(result.message || 'API operation reported failure.');
        }
    } catch (e) {
        // Fallback to check for simple text message if JSON parsing fails
        if (responseText.trim() === WEBHOOK_SUCCESS_MESSAGE) {
            onSuccess();
        } else {
            console.error("Failed to parse API response, and it did not match success text.", responseText);
            throw new Error('Invalid or unexpected response format from API.');
        }
    }
};

export const saveApiConnection = async (api: ApiConnection, isEditing: boolean, userId: string, { onSuccess, onError }: Callbacks) => {
    const event = isEditing ? 'edit' : 'add';
    const payload = {
        event,
        user_id: userId,
        api_connection: prepareApiPayload(api),
    };

    try {
        const response = await fetch(CUD_API_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        await handleApiResponse(response, onSuccess);
    } catch (error: any) {
        onError(error);
    }
};

export const deleteApiConnection = async (apiId: string, userId: string, { onSuccess, onError }: Callbacks) => {
    const payload = {
        event: 'delete',
        user_id: userId,
        api_connection: { id: apiId },
    };
    try {
        const response = await fetch(CUD_API_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        await handleApiResponse(response, onSuccess);
    } catch (error: any) {
        onError(error);
    }
};