package com.tencent.qqshow.data
{
   import com.tencent.qqshow.core.View;
   
   public class ItemString implements IModel
   {
      
      public static var SEPARATOR_CHAR:String = "_";
      
      private var urlHandler:Function;
      
      private var item_url:String;
      
      private var udv_url:String;
      
      public function ItemString()
      {
         super();
      }
      
      public function initialize(param1:*) : void
      {
         this.item_url = param1.item_url;
         this.udv_url = param1.udv_url;
         if(param1.urlHandler != null)
         {
            this.urlHandler = param1.urlHandler;
         }
      }
      
      public function serialize(param1:View) : *
      {
         var _loc2_:Array = [param1.id,param1.layer,"0_0_0_0_0_0_0",param1.depths,Math.round(param1.x * 100) / 100,Math.round(param1.y * 100) / 100,param1.rotation,0,0,0,param1.scaleX * 100,0];
         if(param1.order > -1)
         {
            _loc2_.push(param1.order);
         }
         return _loc2_.join(SEPARATOR_CHAR);
      }
      
      public function deserialize(param1:*, param2:Class = null, param3:Function = null) : View
      {
         var _loc7_:Array = null;
         var _loc4_:String = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
         var _loc5_:View = param2 == null ? new View() : new param2();
         var _loc6_:Array = _loc4_.split(SEPARATOR_CHAR);
         _loc5_.raw = _loc4_;
         _loc5_.id = _loc6_[0];
         _loc5_.name = _loc6_[0];
         _loc5_.x = Number(_loc6_[10]);
         _loc5_.y = Number(_loc6_[11]);
         _loc5_.rotation = Number(_loc6_[12]);
         _loc5_.order = _loc6_[18] == null ? -1 : int(Number(_loc6_[18]));
         _loc5_.layer = parseInt(_loc6_[1],10);
         _loc5_.depths = parseInt(_loc6_[9],10);
         _loc5_.depths = _loc5_.depths == 0 ? _loc5_.layer : _loc5_.depths;
         _loc5_.scaleX = Number(_loc6_[14]) / 100;
         _loc5_.scaleY = Number(_loc6_[15]) / 100;
         if(_loc5_.scaleX == 0)
         {
            _loc5_.scaleX = Number(_loc6_[16]) / 100;
         }
         if(_loc5_.scaleY == 0)
         {
            _loc5_.scaleY = Number(_loc6_[16]) / 100;
         }
         if(_loc5_.scaleX == 0 || _loc5_.scaleY == 0)
         {
            _loc5_.scaleX = _loc5_.scaleY = 1;
         }
         if(this.urlHandler != null)
         {
            _loc5_.url = this.urlHandler(_loc5_.id,_loc5_.layer);
         }
         else if(_loc5_.id.indexOf(".") > -1)
         {
            _loc7_ = _loc5_.id.split(".");
            _loc5_.url = this.udv_url + _loc7_[0] + "_" + _loc7_[1] + "_" + _loc7_[2] + "_" + _loc5_.layer;
         }
         else
         {
            _loc5_.url = this.item_url + _loc5_.id + "/" + _loc5_.layer + "/02/";
         }
         return _loc5_;
      }
      
      public function deserializeBoneFace(param1:*, param2:Class = null, param3:Function = null) : View
      {
         var _loc7_:Array = null;
         var _loc4_:String = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
         var _loc5_:View = param2 == null ? new View() : new param2();
         var _loc6_:Array = _loc4_.split(SEPARATOR_CHAR);
         _loc5_.raw = _loc4_;
         _loc5_.id = _loc6_[0];
         _loc5_.name = _loc6_[0];
         _loc5_.x = Number(_loc6_[3]);
         _loc5_.y = Number(_loc6_[4]);
         _loc5_.rotation = Number(_loc6_[7]);
         _loc5_.layer = parseInt(_loc6_[1],10);
         _loc5_.depths = _loc5_.depths == 0 ? _loc5_.layer : _loc5_.depths;
         _loc5_.scaleX = Number(_loc6_[5]) / 100;
         _loc5_.scaleY = Number(_loc6_[6]) / 100;
         if(_loc5_.scaleX == 0 || _loc5_.scaleY == 0)
         {
            _loc5_.scaleX = _loc5_.scaleY = 1;
         }
         if(this.urlHandler != null)
         {
            _loc5_.url = this.urlHandler(_loc5_.id,_loc5_.layer);
         }
         else if(_loc5_.id.indexOf(".") > -1)
         {
            _loc7_ = _loc5_.id.split(".");
            _loc5_.url = this.udv_url + _loc7_[0] + "_" + _loc7_[1] + "_" + _loc7_[2] + "_" + _loc5_.layer;
         }
         else
         {
            _loc5_.url = this.item_url + _loc5_.id + "/" + _loc5_.layer + "/02/";
         }
         return _loc5_;
      }
      
      public function deserializeBoneClothes(param1:*, param2:Class = null, param3:Function = null) : View
      {
         var _loc7_:Array = null;
         var _loc4_:String = unescape(param1.replace(/&#x([^;]{2,2});/g,"%$1"));
         var _loc5_:View = param2 == null ? new View() : new param2();
         var _loc6_:Array = _loc4_.split(SEPARATOR_CHAR);
         _loc5_.raw = _loc4_;
         _loc5_.id = _loc6_[0];
         _loc5_.name = _loc6_[0];
         _loc5_.layer = parseInt(_loc6_[1],10);
         if(this.urlHandler != null)
         {
            _loc5_.url = this.urlHandler(_loc5_.id,_loc5_.layer);
         }
         else if(_loc5_.id.indexOf(".") > -1)
         {
            _loc7_ = _loc5_.id.split(".");
            _loc5_.url = this.udv_url + _loc7_[0] + "_" + _loc7_[1] + "_" + _loc7_[2] + "_" + _loc5_.layer;
         }
         else
         {
            _loc5_.url = this.item_url + _loc5_.id + "/" + _loc5_.layer + "/02/";
         }
         return _loc5_;
      }
   }
}

