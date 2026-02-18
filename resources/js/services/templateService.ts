import axios from "axios";
import { CertificateTemplate } from "@/types/certificate";

export const templateService = {
  async list(): Promise<CertificateTemplate[]> {
    const { data } = await axios.get(route('editor.templates'));
    return data;
  },

  async get(id: string): Promise<CertificateTemplate> {
    const { data } = await axios.get(route('editor.template',id));
    return data;
  },

  async save(template: CertificateTemplate) {
    return axios.post(route('editor.store'),{
        name: template.name,
        schema: template
    }).then(res => console.log(res));
  }
};
