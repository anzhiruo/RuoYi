package com.ruoyi.framework.shiro.web.filter;

import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.shiro.web.filter.authc.UserFilter;
import com.ruoyi.common.utils.ServletUtils;

/**
 * 用户过滤器
 *
 * 未登录请求：AJAX 请求直接返回 401 JSON（由前端错误处理器统一跳转登录页），
 * 页面请求保持 302 整页跳转到登录页。
 *
 * @author ruoyi
 */
public class LoginFilter extends UserFilter
{
    @Override
    protected boolean onAccessDenied(ServletRequest request, ServletResponse response) throws Exception
    {
        HttpServletRequest httpServletRequest = (HttpServletRequest) request;
        // 如果是Ajax请求，返回401 Json字符串，交由前端错误处理器跳转登录页
        if (ServletUtils.isAjaxRequest(httpServletRequest))
        {
            HttpServletResponse httpServletResponse = (HttpServletResponse) response;
            httpServletResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            ServletUtils.renderString(httpServletResponse, "{\"code\":\"401\",\"msg\":\"未登录或登录超时，请重新登录\"}");
            return false;
        }
        return super.onAccessDenied(request, response);
    }
}
