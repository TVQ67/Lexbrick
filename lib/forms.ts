// getText: lấy một ô của form dưới dạng chuỗi đã bỏ khoảng trắng hai đầu
export const getText = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

// toFieldErrors: đổi danh sách lỗi của zod (mảng chuỗi) sang dạng mà FieldError của shadcn/ui nhận
export const toFieldErrors = (messages?: string[]) => messages?.map((message) => ({ message }));
