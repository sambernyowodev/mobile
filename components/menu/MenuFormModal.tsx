import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, TextInput, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

interface MenuFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (nama: string, harga: number, kategori: string, id?: number) => void;
  initialData?: {
    id: number;
    nama: string;
    harga: number;
    kategori: string;
  } | null;
}

const CATEGORIES = ['Bakso', 'Mie', 'Minuman', 'Gorengan', 'Lainnya'];

export default function MenuFormModal({ visible, onClose, onSubmit, initialData }: MenuFormModalProps) {
  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [kategori, setKategori] = useState('Bakso');

  useEffect(() => {
    if (initialData) {
      setNama(initialData.nama);
      setHarga(initialData.harga.toString());
      setKategori(initialData.kategori);
    } else {
      setNama('');
      setHarga('');
      setKategori('Bakso');
    }
  }, [initialData, visible]);

  const handleSave = () => {
    if (!nama || !harga) return;
    onSubmit(nama, parseInt(harga), kategori, initialData?.id);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-slate-50">
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between shadow-sm">
          <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>
            {initialData ? 'Edit Menu' : 'Tambah Menu'}
          </Text>
          <TouchableOpacity onPress={onClose} className="p-2 bg-slate-100 rounded-full">
             <MaterialIcons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-4">
          <View className="mb-6">
            <Text className="text-slate-700 font-bold mb-2 ml-1" style={{ fontFamily: 'Inter_600SemiBold' }}>Nama Menu</Text>
            <View className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
              <TextInput
                placeholder="Contoh: Bakso Mercon"
                defaultValue={nama}
                onChangeText={setNama}
                className="text-slate-900 font-medium"
                style={{ fontFamily: 'Inter_500Medium' }}
              />
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-slate-700 font-bold mb-2 ml-1" style={{ fontFamily: 'Inter_600SemiBold' }}>Harga (Rp)</Text>
            <View className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
              <TextInput
                placeholder="0"
                keyboardType="numeric"
                defaultValue={harga}
                onChangeText={setHarga}
                className="text-slate-900 font-medium"
                style={{ fontFamily: 'Inter_500Medium' }}
              />
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-slate-700 font-bold mb-3 ml-1" style={{ fontFamily: 'Inter_600SemiBold' }}>Kategori</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setKategori(cat)}
                  className={`px-4 py-2 rounded-full border ${kategori === cat ? 'bg-primary border-primary' : 'bg-white border-slate-200'}`}
                >
                  <Text 
                    className={`font-semibold text-sm ${kategori === cat ? 'text-white' : 'text-slate-600'}`}
                    style={{ fontFamily: kategori === cat ? 'Inter_700Bold' : 'Inter_500Medium' }}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        <View className="p-4 bg-white border-t border-slate-100">
           <TouchableOpacity 
              onPress={handleSave}
              disabled={!nama || !harga}
              className={`w-full py-4 rounded-xl flex-row items-center justify-center shadow-sm ${(!nama || !harga) ? 'bg-slate-300' : 'bg-primary'}`}
            >
              <MaterialIcons name="check" size={24} color="white" />
              <Text className="text-white font-bold text-lg ml-2" style={{ fontFamily: 'Inter_700Bold' }}>
                SIMPAN MENU
              </Text>
            </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
