let access_token: string | null;
export const getAccessToken = () => access_token;
export const setAccessToken = (token: string | null) => {
    access_token = token;
};
