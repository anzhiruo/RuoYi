package com.ruoyi.web.controller.system;

import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import com.ruoyi.common.core.controller.BaseController;
import com.ruoyi.common.core.domain.AjaxResult;
import com.ruoyi.common.core.domain.entity.SysUser;
import com.ruoyi.common.utils.StringUtils;
import com.ruoyi.system.service.ISysMenuService;
import com.ruoyi.system.service.ISysRoleService;

/**
 * 前端 SPA 专用接口
 * <p>
 * 为 Ant Design Pro 前端提供当前登录用户信息、角色与权限码。
 * 仅新增接口，不修改任何既有功能。
 *
 * @author ruoyi
 */
@Controller
public class SysApiController extends BaseController
{
    @Autowired
    private ISysRoleService roleService;

    @Autowired
    private ISysMenuService menuService;

    /**
     * 获取当前登录用户信息（含角色权限字符、菜单权限码）
     * 供前端 getInitialState 调用，登录后拉取一次。
     */
    @GetMapping("/getInfo")
    @ResponseBody
    public AjaxResult getInfo()
    {
        SysUser user = getSysUser();
        if (StringUtils.isNull(user))
        {
            return error("未登录或登录超时，请重新登录");
        }
        // 角色权限字符集合（如 admin、common）
        Set<String> roles = roleService.selectRoleKeys(user.getUserId());
        // 菜单权限码集合（如 system:user:list）
        Set<String> permissions = menuService.selectPermsByUserId(user.getUserId());
        AjaxResult ajax = success();
        ajax.put("user", user);
        ajax.put("roles", roles);
        ajax.put("permissions", permissions);
        return ajax;
    }
}
