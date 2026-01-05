import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export interface Message {
    id?: string;
    title: string;
    content: string;
    type: 'dosen' | 'akademik';
    createdBy: {
        nim: string;
        name: string;
    };
    createdAt: any;
    read: boolean;
}

/**
 * Add a new message to Firestore
 */
export async function addMessage(
    title: string,
    content: string,
    type: 'dosen' | 'akademik',
    createdBy: { nim: string; name: string }
): Promise<string> {
    try {
        const messageData: Omit<Message, 'id'> = {
            title,
            content,
            type,
            createdBy,
            createdAt: serverTimestamp(),
            read: false,
        };

        const docRef = await addDoc(collection(db, 'messages'), messageData);
        console.log('✅ Message added to Firestore with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('❌ Error adding message to Firestore:', error);
        throw new Error('Gagal menyimpan pesan ke database');
    }
}
