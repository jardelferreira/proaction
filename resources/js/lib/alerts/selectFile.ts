import { Alert } from "@/lib/alert";

export async function selectFile(title?: string) {
    let selectedFile: File | null = null;

    const result = await Alert.fire({
        title: title || 'Selecione um arquivo',
        html: `
            <div class="w-full max-w-md mx-auto px-4 py-2">
                <label
                    for="file-upload"
                    id="drop-area"
                    class="relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-blue-300 rounded-xl cursor-pointer bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-all duration-300 ease-in-out group"
                >
                    <div class="flex flex-col items-center justify-center pt-5 pb-6" id="upload-content">
                        <svg class="w-12 h-12 mb-4 text-blue-500 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        <p class="mb-2 text-sm text-gray-700 font-medium">
                            <span class="text-blue-600">Clique para fazer upload</span> ou arraste aqui
                        </p>
                        <p class="text-xs text-gray-500 font-medium">
                            Formatos aceitos: XLSX, XLS, CSV, ODS
                        </p>
                        <p class="text-xs text-gray-400 mt-1">
                            Tamanho máximo: 10MB
                        </p>
                    </div>
                    <input
                        id="file-upload"
                        type="file"
                        class="hidden"
                        accept=".xlsx,.xls,.csv,.ods"
                    />
                </label>

                <!-- Preview do arquivo -->
                <div id="file-preview" class="mt-4 hidden">
                    <div class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center space-x-3 flex-1 min-w-0">
                                <div class="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                    <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                </div>
                                <div class="flex-1 min-w-0">
                                    <p class="text-sm font-medium text-gray-900 truncate" id="file-name-text"></p>
                                    <p class="text-xs text-gray-500" id="file-size-text"></p>
                                </div>
                            </div>
                            <button
                                type="button"
                                id="remove-file"
                                class="ml-3 flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                            >
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'Confirmar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#6b7280',
        customClass: {
            popup: 'rounded-xl',
            confirmButton: 'rounded-lg px-6 py-2.5 font-medium',
            cancelButton: 'rounded-lg px-6 py-2.5 font-medium'
        },
        didOpen: () => {
            const popup = Alert.getPopup();
            const fileInput = document.getElementById('file-upload') as HTMLInputElement;
            const dropArea = document.getElementById('drop-area') as HTMLLabelElement;
            const uploadContent = document.getElementById('upload-content') as HTMLDivElement;
            const filePreview = document.getElementById('file-preview') as HTMLDivElement;
            const fileNameText = document.getElementById('file-name-text') as HTMLParagraphElement;
            const fileSizeText = document.getElementById('file-size-text') as HTMLParagraphElement;
            const removeFileBtn = document.getElementById('remove-file') as HTMLButtonElement;

            // Função para formatar o tamanho do arquivo
            const formatFileSize = (bytes: number): string => {
                if (bytes === 0) return '0 Bytes';
                const k = 1024;
                const sizes = ['Bytes', 'KB', 'MB', 'GB'];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
            };

            // Função para validar arquivo
            const isValidFile = (file: File): boolean => {
                const validExtensions = ['.xlsx', '.xls', '.csv', '.ods'];
                const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
                return validExtensions.includes(fileExtension);
            };

            // Função para mostrar o arquivo
            const showFile = (file: File) => {
                if (!isValidFile(file)) {
                    Alert.showValidationMessage('Formato de arquivo inválido. Use XLSX, XLS, CSV ou ODS.');
                    return;
                }
                Alert.resetValidationMessage()
                dropArea.style.display = "none"
                selectedFile = file;
                fileNameText.textContent = file.name;
                fileSizeText.textContent = formatFileSize(file.size);
                uploadContent.classList.add('hidden');
                filePreview.classList.remove('hidden');
            };

            // Função para remover o arquivo
            const removeFile = () => {
                selectedFile = null;
                fileInput.value = '';
                uploadContent.classList.remove('hidden');
                filePreview.classList.add('hidden');
                dropArea.style.display = "";
            };

            // Event listener para input
            fileInput?.addEventListener('change', (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) showFile(file);
            });

            // Event listener para remover arquivo
            removeFileBtn?.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                removeFile();
            });

            // ===== CORREÇÃO: Drag and Drop no popup do SweetAlert2 =====

            // Prevenir comportamento padrão no popup inteiro
            if (popup) {
                popup.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }, false);

                popup.addEventListener('drop', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }, false);
            }

            // Eventos de drag no dropArea
            const dragEvents = ['dragenter', 'dragover', 'dragleave', 'drop'];
            dragEvents.forEach(eventName => {
                dropArea?.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                }, false);
            });

            // Visual feedback ao arrastar
            ['dragenter', 'dragover'].forEach(eventName => {
                dropArea?.addEventListener(eventName, () => {
                    dropArea.classList.add('border-blue-500', 'bg-blue-100', 'scale-105');
                }, false);
            });

            ['dragleave', 'drop'].forEach(eventName => {
                dropArea?.addEventListener(eventName, () => {
                    dropArea.classList.remove('border-blue-500', 'bg-blue-100', 'scale-105');
                }, false);
            });

            // Handler do drop
            dropArea?.addEventListener('drop', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const files = e.dataTransfer?.files;
                if (files && files.length > 0) {
                    showFile(files[0]);

                }
            }, false);
        },
        preConfirm: () => {
            if (!selectedFile) {
                Alert.showValidationMessage('Por favor, selecione um arquivo');
                return false;
            }
            return selectedFile;
        }
    });

    return result?.value || null;
}
// Exemplo 1: Input simples
// export const selectFile = async () => {
//   const { value: userInput } = await Alert.fire({
//     title: 'Digite seu nome',
//     input: 'text',
//     inputLabel: 'Seu nome',
//     inputPlaceholder: 'Ex: João Silva',
//     showCancelButton: true,
//     confirmButtonText: 'Confirmar',
//     cancelButtonText: 'Cancelar',
//     inputValidator: (value) => {
//       if (!value) {
//         return 'Você precisa digitar algo!';
//       }
//     }
//   });

//   if (userInput) {
//     Alert.fire(`Olá, ${userInput}!`);
//   }
// };
